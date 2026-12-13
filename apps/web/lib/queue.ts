import "server-only";
import { Connection } from "rabbitmq-client";
import { MEDIA_EXCHANGE, STITCH_KEY, type StitchJob } from "@repo/lib/queue";
import { ENV } from "./env";

const TIMEOUT_MS = 5000;

/**
 * Sends a finished recording to the video worker. Never throws: the job is already saved in
 * Postgres, and the worker's sweeper picks up whatever didn't arrive here.
 *
 * It opens a connection per call because recordings finish rarely, and an idle one would break on
 * serverless hosts and count towards the broker's connection limit.
 */
export async function sendStitchJob(job: StitchJob): Promise<boolean> {
    if (!ENV.RABBITMQ_URL) {
        console.warn("[queue] RABBITMQ_URL is not set, so recordings wait for the worker's next sweep");
        return false;
    }

    let rabbit: Connection | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        rabbit = new Connection({
            url: ENV.RABBITMQ_URL,
            connectionName: "aakaar-web",
            connectionTimeout: TIMEOUT_MS,
            acquireTimeout: TIMEOUT_MS,
        });
        // Failures also reject send(). Without a listener they would crash the process.
        rabbit.on("error", () => undefined);

        const publisher = rabbit.createPublisher({ confirm: true });
        await Promise.race([
            publisher.send({ exchange: MEDIA_EXCHANGE, routingKey: STITCH_KEY, durable: true }, job),
            new Promise((_, reject) => {
                timer = setTimeout(() => reject(new Error("timed out")), TIMEOUT_MS);
            }),
        ]);
        return true;
    } catch (error) {
        const reason = error instanceof Error ? error.message : "unknown error";
        console.error(`[queue] could not send video ${job.videoId}, the worker's sweep will find it: ${reason}`);
        return false;
    } finally {
        clearTimeout(timer);
        // The message is confirmed or given up on, so there is nothing to wait for.
        rabbit?.unsafeDestroy();
    }
}
