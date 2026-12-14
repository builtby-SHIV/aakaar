import { createReadStream } from "node:fs";
import type { Readable } from "node:stream";
import { GetObjectCommand, S3Client, paginateListObjectsV2 } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import type { Claim } from "./db";
import { ENV } from "./env";
import { STALL_SECONDS } from "./timing";
import { PermanentError } from "./errors";

const s3 = new S3Client({
    region: "auto",
    endpoint: ENV.S3_API,
    forcePathStyle: true,
    // Without these, a connection that goes silent would block the job until MAX_JOB_SECONDS.
    requestHandler: { connectionTimeout: 10_000, socketTimeout: STALL_SECONDS * 1000 },
    credentials: {
        accessKeyId: ENV.ACCESS_KEY_ID,
        secretAccessKey: ENV.SECRET_ACCESS_KEY,
    },
});

// Must match chunkKey in apps/web/lib/r2-keys.ts.
export const finalKey = (claim: Claim) =>
    `projects/${claim.projectId}/videos/${claim.videoId}`;

const chunkKey = (claim: Claim, index: number) =>
    `${finalKey(claim)}/chunks/${String(index).padStart(8, "0")}.webm`;

/** Returns every chunk key in order, or throws if any are missing from storage. */
export async function findChunks(claim: Claim, signal: AbortSignal): Promise<string[]> {
    if (claim.expectedChunks <= 0)
        throw new PermanentError("incomplete", "The recording has no chunks");

    const found = new Set<string>();
    const pages = paginateListObjectsV2(
        { client: s3 },
        { Bucket: ENV.S3_BUCKET, Prefix: `${finalKey(claim)}/chunks/` },
        { abortSignal: signal },
    );
    for await (const page of pages)
        for (const object of page.Contents ?? [])
            if (object.Key)
                found.add(object.Key);

    const keys = Array.from({ length: claim.expectedChunks }, (_, index) => chunkKey(claim, index));
    const missing = keys.flatMap((key, index) => (found.has(key) ? [] : [index]));
    if (missing.length > 0)
        throw new PermanentError(
            "incomplete",
            `Missing ${missing.length} of ${keys.length} chunks (first missing: ${missing[0]})`,
        );
    return keys;
}

/** Streams chunks one after another, so memory use doesn't grow with the recording. */
export async function* readChunks(keys: string[], signal: AbortSignal): AsyncGenerator<Buffer> {
    for (const key of keys) {
        const { Body } = await s3.send(
            new GetObjectCommand({ Bucket: ENV.S3_BUCKET, Key: key }),
            { abortSignal: signal },
        );
        const body = Body as Readable;
        // The SDK's signal covers the request. A download that hangs halfway must stop too.
        const stop = () => void body.destroy(new Error("Download aborted"));
        signal.addEventListener("abort", stop, { once: true });
        try {
            for await (const data of body)
                yield data as Buffer;
        } finally {
            signal.removeEventListener("abort", stop);
        }
    }
}

export async function uploadFile(key: string, path: string, contentType: string, signal: AbortSignal) {
    signal.throwIfAborted();
    const upload = new Upload({
        client: s3,
        params: {
            Bucket: ENV.S3_BUCKET,
            Key: key,
            Body: createReadStream(path),
            ContentType: contentType,
        },
        partSize: 16 * 1024 * 1024, // 10,000 parts at most, so this allows files up to 160 GB
        queueSize: 3,
    });
    const abort = () => void upload.abort();
    signal.addEventListener("abort", abort, { once: true });
    try {
        await upload.done();
    } finally {
        signal.removeEventListener("abort", abort);
    }
}
