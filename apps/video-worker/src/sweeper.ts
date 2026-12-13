import type { Broker } from "./broker";
import { closeAbandonedRecordings, takeDueVideos, undoTake } from "./db";
import { ENV } from "./env";

async function sweep(broker: Broker) {
    const abandoned = await closeAbandonedRecordings();
    if (abandoned.length > 0)
        console.log("[sweeper] closed abandoned recordings:", abandoned.join(", "));

    const due = await takeDueVideos();
    const results = await Promise.allSettled(due.map((videoId) => broker.publishStitch({ videoId })));
    for (const [index, result] of results.entries()) {
        const videoId = due[index]!;
        if (result.status === "fulfilled") {
            console.log(`[sweeper] published video ${videoId}`);
            continue;
        }
        console.error(`[sweeper] could not publish video ${videoId}:`, result.reason);
        await undoTake(videoId);
    }
}

/**
 * The backup. Jobs normally arrive straight from the web app, but if RabbitMQ was down or lost a
 * message, the job is still in Postgres and gets published from here.
 */
export function startSweeper(broker: Broker) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    let current = Promise.resolve();

    const tick = () => {
        current = sweep(broker)
            .catch((error) => console.error("[sweeper]", error instanceof Error ? error.message : error))
            .then(() => {
                if (!stopped)
                    timer = setTimeout(tick, ENV.SWEEP_SECONDS * 1000);
            });
    };
    tick();

    return async () => {
        stopped = true;
        clearTimeout(timer);
        await current;
    };
}
