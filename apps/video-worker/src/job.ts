import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { ConsumerStatus } from "rabbitmq-client";
import type { Broker } from "./broker";
import {
    claimVideo,
    completeClaim,
    failClaim,
    releaseClaim,
    scheduleRetry,
    sendHeartbeat,
    type Claim,
} from "./db";
import { ENV } from "./env";
import {
    HEARTBEAT_SECONDS,
    LEASE_SECONDS,
    MAX_ATTEMPTS,
    RETRY_DELAYS_SECONDS,
    STALL_SECONDS,
} from "./timing";
import { LostClaimError, PermanentError, ShutdownError } from "./errors";
import { pickContainer, stitch } from "./ffmpeg";
import { finalKey, findChunks, readChunks, uploadFile } from "./storage";

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/**
 * Tells everyone "this job is being worked on" until stopped. If the claim is lost, or the database
 * has been unreachable for so long that others may assume we died, it aborts the job.
 */
function startHeartbeat(claim: Claim, abort: (reason: Error) => void) {
    let lastBeat = Date.now();
    let sending = false;
    const timer = setInterval(async () => {
        if (Date.now() - lastBeat > LEASE_SECONDS * 1000)
            return abort(new LostClaimError("No heartbeat reached the database in time"));
        if (sending)
            return;
        sending = true;
        const startedAt = Date.now();
        try {
            if (await sendHeartbeat(claim))
                lastBeat = startedAt;
            else
                abort(new LostClaimError());
        } catch (error) {
            console.warn(`[video ${claim.videoId}] heartbeat failed:`, message(error));
        } finally {
            sending = false;
        }
    }, HEARTBEAT_SECONDS * 1000);
    return () => clearInterval(timer);
}

async function stitchVideo(claim: Claim, signal: AbortSignal) {
    const chunks = await findChunks(claim, signal);
    const probeSignal = AbortSignal.any([signal, AbortSignal.timeout(STALL_SECONDS * 1000)]);
    const container = await pickContainer(readChunks(chunks.slice(0, 1), probeSignal), probeSignal);
    const directory = await mkdtemp(join(tmpdir(), `stitch-${claim.videoId}-`));
    try {
        const outputPath = join(directory, "output");
        await stitch((stitchSignal) => readChunks(chunks, stitchSignal), container, outputPath, signal);
        // Make sure the job is still ours before replacing the final file.
        if (!(await sendHeartbeat(claim)))
            throw new LostClaimError();
        await uploadFile(finalKey(claim), outputPath, container.contentType, signal);
    } finally {
        await rm(directory, { recursive: true, force: true, maxRetries: 5 }).catch((error) =>
            console.warn(`[video ${claim.videoId}] could not remove temp files:`, message(error)),
        );
    }
}

/** Don't throw away a finished job because of one failed query. */
async function persist<T>(write: () => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
        try {
            return await write();
        } catch (error) {
            if (attempt === 5)
                throw error;
            await sleep(attempt * 1000);
        }
    }
}

export async function handleStitchJob(
    body: unknown,
    broker: Broker,
    shutdown: AbortSignal,
): Promise<ConsumerStatus> {
    const videoId = (body as { videoId?: unknown } | null)?.videoId;
    if (typeof videoId !== "number" || !Number.isInteger(videoId)) {
        console.error("[job] dropping malformed message:", body);
        return ConsumerStatus.DROP;
    }
    if (shutdown.aborted)
        return ConsumerStatus.NACK;

    let outcome: Awaited<ReturnType<typeof claimVideo>>;
    try {
        outcome = await claimVideo(videoId);
    } catch (error) {
        // The database is down. Pause first, or RabbitMQ would redeliver in a tight loop.
        console.error(`[video ${videoId}] could not claim:`, message(error));
        await sleep(5000, undefined, { signal: shutdown }).catch(() => undefined);
        return ConsumerStatus.NACK;
    }

    if (outcome.result === "claimed")
        return runClaim(outcome.claim, broker, shutdown);
    if (outcome.result === "exhausted") {
        console.error(`[video ${videoId}] gave up: the worker died on every attempt`);
        return ConsumerStatus.DROP;
    }
    if (outcome.result === "busy") {
        // Another worker is on it, or just died and its heartbeat isn't stale yet. Look again later.
        const delay = RETRY_DELAYS_SECONDS[0]!;
        console.log(`[video ${videoId}] is being worked on, checking again in ${delay}s`);
        await broker.publishRetry({ videoId }, delay).catch((error) =>
            console.error(`[video ${videoId}] could not queue the check:`, message(error)),
        );
        return ConsumerStatus.ACK;
    }
    console.log(`[video ${videoId}] nothing to do`);
    return ConsumerStatus.ACK;
}

async function runClaim(claim: Claim, broker: Broker, shutdown: AbortSignal): Promise<ConsumerStatus> {
    const { videoId, attempt } = claim;
    const job = new AbortController();
    const stop = () => job.abort(new ShutdownError());
    shutdown.addEventListener("abort", stop, { once: true });
    if (shutdown.aborted)
        stop();
    const timeout = setTimeout(
        () => job.abort(new Error(`Job ran longer than ${ENV.MAX_JOB_SECONDS}s`)),
        ENV.MAX_JOB_SECONDS * 1000,
    );
    const stopHeartbeat = startHeartbeat(claim, (reason) => job.abort(reason));

    console.log(`[video ${videoId}] started, attempt ${attempt} of ${MAX_ATTEMPTS}`);
    try {
        try {
            await stitchVideo(claim, job.signal);
        } catch (error) {
            // An abort surfaces as all kinds of errors, so use the reason behind it.
            return await handleFailure(claim, job.signal.aborted ? job.signal.reason : error, broker);
        }
        const saved = await persist(() => completeClaim(claim));
        console.log(`[video ${videoId}] ${saved ? "done" : "finished, but this worker had lost the job"}`);
        return ConsumerStatus.ACK;
    } catch (error) {
        // Postgres can't be reached to record the result. Redeliver, so the job reruns once it can.
        console.error(`[video ${videoId}] could not save the result:`, message(error));
        return ConsumerStatus.NACK;
    } finally {
        stopHeartbeat();
        clearTimeout(timeout);
        shutdown.removeEventListener("abort", stop);
    }
}

async function handleFailure(claim: Claim, error: unknown, broker: Broker): Promise<ConsumerStatus> {
    const { videoId, attempt } = claim;
    const reason = message(error);

    if (error instanceof LostClaimError) {
        console.warn(`[video ${videoId}] stopped: ${reason}`);
        // Usually someone else has it. If not, the redelivered message picks it up again.
        return ConsumerStatus.NACK;
    }
    if (error instanceof ShutdownError) {
        await releaseClaim(claim);
        console.log(`[video ${videoId}] handed back for another worker`);
        return ConsumerStatus.NACK;
    }

    const delay = RETRY_DELAYS_SECONDS[attempt - 1];
    if (error instanceof PermanentError || delay === undefined) {
        const status = error instanceof PermanentError ? error.status : "failed";
        console.error(`[video ${videoId}] ${status}: ${reason}`);
        const saved = await persist(() => failClaim(claim, status, reason));
        return saved ? ConsumerStatus.DROP : ConsumerStatus.ACK;
    }

    console.warn(`[video ${videoId}] attempt ${attempt} failed, retrying in ${delay}s: ${reason}`);
    if (await persist(() => scheduleRetry(claim, delay, reason)))
        await broker.publishRetry({ videoId }, delay).catch((publishError) =>
            // The sweeper publishes it later instead.
            console.error(`[video ${videoId}] could not queue the retry:`, message(publishError)),
        );
    return ConsumerStatus.ACK;
}
