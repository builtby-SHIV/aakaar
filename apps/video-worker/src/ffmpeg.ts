import { spawn } from "node:child_process";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { ENV } from "./env";

/** Runs a program with `input` on stdin. Kills it when the signal aborts. */
async function run(
    command: string,
    args: string[],
    input: AsyncIterable<Buffer>,
    signal: AbortSignal,
    { mayStopReadingEarly = false } = {},
): Promise<string> {
    signal.throwIfAborted();
    const child = spawn(command, args, { stdio: ["pipe", "pipe", "pipe"] });
    const kill = () => void child.kill("SIGKILL");
    signal.addEventListener("abort", kill, { once: true });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (data) => (stdout += data));
    child.stderr.on("data", (data) => (stderr = (stderr + data).slice(-4000)));

    // Errors from reading the input, as opposed to ffmpeg closing its end of the pipe.
    let readError: unknown;
    async function* source() {
        try {
            yield* input;
        } catch (error) {
            readError = error;
            // ffmpeg must not mistake what it got so far for the whole recording.
            kill();
            throw error;
        }
    }

    const exited = new Promise<number | null>((resolve, reject) => {
        child.once("error", reject);
        child.once("close", resolve);
    });
    const fed = pipeline(Readable.from(source()), child.stdin, { signal }).then(
        () => true,
        () => false,
    );

    try {
        const [code, readEverything] = await Promise.all([exited, fed]);
        signal.throwIfAborted();
        if (readError)
            throw readError;
        if (code !== 0)
            throw new Error(`${command} exited with code ${code}: ${stderr.trim()}`);
        if (!readEverything && !mayStopReadingEarly)
            throw new Error(`${command} stopped before reading the whole recording`);
        return stdout;
    } finally {
        signal.removeEventListener("abort", kill);
    }
}

const WEBM_CODECS = new Set(["vp8", "vp9", "av1", "opus", "vorbis"]);

export interface Container {
    format: "webm" | "mp4";
    contentType: string;
}

/**
 * Chunks are always named .webm, but browsers may record H.264, HEVC or AAC, which WebM can't hold.
 * Those are written as MP4 instead. Only the first chunk has the header ffprobe needs.
 */
export async function pickContainer(
    firstChunk: AsyncIterable<Buffer>,
    signal: AbortSignal,
): Promise<Container> {
    const output = await run(
        "ffprobe",
        ["-v", "error", "-show_entries", "stream=codec_name", "-of", "json", "-i", "pipe:0"],
        firstChunk,
        signal,
        { mayStopReadingEarly: true },
    );
    const { streams = [] } = JSON.parse(output) as { streams?: { codec_name?: string }[] };
    if (streams.length === 0)
        throw new Error("The first chunk contains no audio or video");
    return streams.every((stream) => WEBM_CODECS.has(stream.codec_name ?? ""))
        ? { format: "webm", contentType: "video/webm" }
        : { format: "mp4", contentType: "video/mp4" };
}

/** Joins the chunks without re-encoding, and stops ffmpeg if it gets stuck. */
export async function stitch(
    openChunks: (signal: AbortSignal) => AsyncIterable<Buffer>,
    container: Container,
    outputPath: string,
    jobSignal: AbortSignal,
) {
    const stalled = new AbortController();
    // Also given to the download: killing ffmpeg alone would leave a hung download waiting forever.
    const signal = AbortSignal.any([jobSignal, stalled.signal]);
    let bytesRead = 0;
    let lastState = "";
    let lastChange = Date.now();

    async function* counted() {
        for await (const data of openChunks(signal)) {
            bytesRead += data.length;
            yield data;
        }
    }

    const watchdog = setInterval(async () => {
        const file = await stat(outputPath).catch(() => null);
        const state = `${bytesRead}:${file?.size}:${file?.mtimeMs}`;
        if (state !== lastState) {
            lastState = state;
            lastChange = Date.now();
        } else if (Date.now() - lastChange > ENV.STALL_SECONDS * 1000) {
            stalled.abort(new Error(`ffmpeg made no progress for ${ENV.STALL_SECONDS}s`));
        }
    }, Math.min(5000, ENV.STALL_SECONDS * 250));

    try {
        await run(
            "ffmpeg",
            [
                "-hide_banner", "-loglevel", "error", "-y",
                "-i", "pipe:0",
                "-map", "0", "-c", "copy",
                ...(container.format === "mp4" ? ["-movflags", "+faststart"] : []),
                "-f", container.format,
                outputPath,
            ],
            counted(),
            signal,
        );
    } finally {
        clearInterval(watchdog);
    }
}
