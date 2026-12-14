import { z } from "zod";

const EnvSchema = z.object({
    DATABASE_URL: z.url(),
    RABBITMQ_URL: z.url(),
    S3_API: z.url(),
    ACCESS_KEY_ID: z.string().nonempty(),
    SECRET_ACCESS_KEY: z.string().nonempty(),
    S3_BUCKET: z.string().nonempty().default("aakaar"),

    MAX_JOB_SECONDS: z.coerce.number().positive().default(3 * 60 * 60),
    SWEEP_SECONDS: z.coerce.number().positive().default(30 * 60),
});

export const ENV = EnvSchema.parse(process.env);
