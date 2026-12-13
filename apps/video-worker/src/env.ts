import { z } from "zod";

const EnvSchema = z.object({
    DATABASE_URL: z.url(),
    RABBITMQ_URL: z.url(),
    S3_API: z.url(),
    ACCESS_KEY_ID: z.string().nonempty(),
    SECRET_ACCESS_KEY: z.string().nonempty(),
    S3_BUCKET: z.string().nonempty().default("aakaar"),

    HEARTBEAT_SECONDS: z.coerce.number().positive().default(15),
    LEASE_SECONDS: z.coerce.number().positive().default(120),
    STALL_SECONDS: z.coerce.number().positive().default(60),
    MAX_JOB_SECONDS: z.coerce.number().positive().default(3 * 60 * 60),
    SWEEP_SECONDS: z.coerce.number().positive().default(30 * 60),
    ABANDONED_MINUTES: z.coerce.number().int().positive().default(30),
    RETRY_DELAYS_SECONDS: z
        .string()
        .default("30,300,1800")
        .transform((value) => value.split(",").map(Number))
        .pipe(z.array(z.number().int().positive()).nonempty()),
}).refine((env) => env.LEASE_SECONDS >= env.HEARTBEAT_SECONDS * 3, {
    message: "LEASE_SECONDS must be at least three heartbeats, or a slow query looks like a dead worker",
    path: ["LEASE_SECONDS"],
});

export const ENV = EnvSchema.parse(process.env);

export const MAX_ATTEMPTS = ENV.RETRY_DELAYS_SECONDS.length + 1;
