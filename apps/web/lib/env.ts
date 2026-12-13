import { z } from "zod";
import "dotenv/config";

const EnvSchema = z.object({
    LIVEKIT_URL: z.url().nonempty(),
    LIVEKIT_API_KEY: z.string().nonempty(),
    LIVEKIT_API_SECRET: z.string().nonempty(),
    GOOGLE_CLIENT_ID: z.string().nonempty(),
    GOOGLE_CLIENT_SECRET: z.string().nonempty(),
    AUTH_SECRET: z.string().min(32),
    DATABASE_URL: z.url().nonempty(),
    ACCESS_KEY_ID: z.string().nonempty(),
    SECRET_ACCESS_KEY: z.string().nonempty(),
    S3_API: z.url().nonempty(),
    // Optional: without it, recordings wait for the video worker's next sweep.
    RABBITMQ_URL: z.url().optional(),
    NODE_ENV: z.enum(["development", "production"])
});

export const ENV = EnvSchema.parse(process.env);