import { Connection, type Consumer, type ConsumerHandler } from "rabbitmq-client";
import { MEDIA_EXCHANGE as EXCHANGE, STITCH_KEY, type StitchJob } from "@repo/lib/queue";
import { ENV } from "./env";
import { RETRY_DELAYS_SECONDS } from "./timing";

const DEAD_EXCHANGE = "media.dead";
export const DEAD_QUEUE = "q.media.dead";
export const STITCH_QUEUE = "q.video.stitch";

const retryQueue = (seconds: number) => `${STITCH_QUEUE}.retry.${seconds}s`;

const quorum = { "x-queue-type": "quorum" } as const;
const stitchQueueOptions = {
    queue: STITCH_QUEUE,
    durable: true,
    arguments: {
        ...quorum,
        "x-dead-letter-exchange": DEAD_EXCHANGE,
        "x-delivery-limit": 20,
        // RabbitMQ takes back a job that isn't acknowledged in 30 minutes. Ours can run longer.
        "x-consumer-timeout": (ENV.MAX_JOB_SECONDS + 600) * 1000,
    },
};

export function connectBroker() {
    const rabbit = new Connection({
        url: ENV.RABBITMQ_URL,
        connectionName: "aakaar-video-worker",
        retryLow: 1000,
        retryHigh: 30_000,
    });
    rabbit.on("error", (error) => console.error("[rabbitmq]", error.message));
    rabbit.on("connection", () => console.log("[rabbitmq] connected"));

    // With confirms on, send() only resolves once RabbitMQ has stored the message.
    const publisher = rabbit.createPublisher({ confirm: true, maxAttempts: 2 });

    return {
        async declareTopology() {
            await rabbit.exchangeDeclare({ exchange: EXCHANGE, type: "topic", durable: true });
            await rabbit.exchangeDeclare({ exchange: DEAD_EXCHANGE, type: "fanout", durable: true });
            await rabbit.queueDeclare({ queue: DEAD_QUEUE, durable: true, arguments: quorum });
            await rabbit.queueBind({ queue: DEAD_QUEUE, exchange: DEAD_EXCHANGE });
            await rabbit.queueDeclare(stitchQueueOptions);
            await rabbit.queueBind({ queue: STITCH_QUEUE, exchange: EXCHANGE, routingKey: STITCH_KEY });

            // Nobody reads the retry queues. Messages expire there and drop back into the main one.
            for (const seconds of RETRY_DELAYS_SECONDS)
                await rabbit.queueDeclare({
                    queue: retryQueue(seconds),
                    durable: true,
                    arguments: {
                        ...quorum,
                        "x-message-ttl": seconds * 1000,
                        "x-dead-letter-exchange": EXCHANGE,
                        "x-dead-letter-routing-key": STITCH_KEY,
                    },
                });
        },

        async publishStitch(job: StitchJob) {
            await publisher.send({ exchange: EXCHANGE, routingKey: STITCH_KEY, durable: true }, job);
        },

        async publishRetry(job: StitchJob, delaySeconds: number) {
            await publisher.send({ routingKey: retryQueue(delaySeconds), durable: true }, job);
        },

        consumeStitch(handler: ConsumerHandler): Consumer {
            const consumer = rabbit.createConsumer(
                {
                    queue: STITCH_QUEUE,
                    queueOptions: stitchQueueOptions,
                    qos: { prefetchCount: 1 },
                    concurrency: 1,
                },
                handler,
            );
            consumer.on("error", (error) => console.error("[consumer]", error.message));
            consumer.on("ready", () => console.log("[consumer] waiting for jobs"));
            return consumer;
        },

        async close() {
            await publisher.close();
            await rabbit.close();
        },
    };
}

export type Broker = ReturnType<typeof connectBroker>;
