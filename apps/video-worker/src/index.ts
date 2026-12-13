import { setTimeout as sleep } from "node:timers/promises";
import { connectBroker } from "./broker";
import { closeDb } from "./db";
import { handleStitchJob } from "./job";
import { startSweeper } from "./sweeper";

const shutdown = new AbortController();
const broker = connectBroker();
const closers: (() => Promise<void>)[] = [];

async function stop(signal: string) {
    if (shutdown.signal.aborted)
        return;
    console.log(`[worker] ${signal}: handing back the current job and stopping`);
    // Hosts kill the process soon after SIGTERM, so never hang here.
    setTimeout(() => process.exit(1), 20_000).unref();
    shutdown.abort();
    for (const close of closers)
        await close();
    await broker.close();
    await closeDb();
    process.exit(0);
}
process.on("SIGTERM", () => void stop("SIGTERM"));
process.on("SIGINT", () => void stop("SIGINT"));

// RabbitMQ may start after us, so keep trying.
for (let ready = false; !ready && !shutdown.signal.aborted; ) {
    try {
        await broker.declareTopology();
        ready = true;
    } catch (error) {
        console.error("[rabbitmq] setup failed, retrying:", error instanceof Error ? error.message : error);
        await sleep(5000);
    }
}

if (!shutdown.signal.aborted) {
    const consumer = broker.consumeStitch((msg) => handleStitchJob(msg.body, broker, shutdown.signal));
    closers.push(() => consumer.close(), startSweeper(broker));
}
