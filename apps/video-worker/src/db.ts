import { and, eq, gte, lt, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import type { PgUpdateSetSource } from "drizzle-orm/pg-core";
import { Pool } from "pg";
import { videoChunks, videos } from "@repo/database/schema";
import { ENV } from "./env";
import { ABANDONED_MINUTES, LEASE_SECONDS, MAX_ATTEMPTS } from "./timing";

// The web app's client speaks Neon's HTTP protocol. A long-running worker uses a normal pool.
const pool = new Pool({
    connectionString: ENV.DATABASE_URL,
    max: 4,
    connectionTimeoutMillis: 10_000,
    query_timeout: 20_000,
});
// Without a listener, an idle connection dropped by the server would crash the process.
pool.on("error", (error) => console.error("[db] idle connection error:", error.message));

export const db = drizzle(pool);
export const closeDb = () => pool.end();

export interface Claim {
    videoId: number;
    projectId: number;
    expectedChunks: number;
    attempt: number;
    token: string;
}

/** If a published job is still untouched after this long, publish it again. Duplicates are harmless. */
const REPUBLISH_SECONDS = 10 * 60;

const secondsFromNow = (seconds: number) => sql`now() + make_interval(secs => ${seconds})`;

/** Pending, or owned by a worker that stopped sending heartbeats. */
const isClaimable = or(
    eq(videos.status, "pending_stitch"),
    and(
        eq(videos.status, "stitching"),
        or(
            sql`${videos.heartbeatAt} is null`,
            sql`${videos.heartbeatAt} < now() - make_interval(secs => ${LEASE_SECONDS})`,
        ),
    ),
);

/** Takes the job in one atomic statement, so only one worker can win. */
export async function claimVideo(
    videoId: number,
): Promise<{ result: "claimed"; claim: Claim } | { result: "exhausted" | "busy" | "finished" }> {
    const token = crypto.randomUUID();
    const [row] = await db
        .update(videos)
        .set({
            status: "stitching",
            claimToken: token,
            heartbeatAt: sql`now()`,
            attempts: sql`${videos.attempts} + 1`,
            publishAfter: null,
        })
        .where(and(eq(videos.id, videoId), isClaimable, lt(videos.attempts, MAX_ATTEMPTS)))
        .returning();

    if (row)
        return {
            result: "claimed",
            claim: {
                videoId: row.id,
                projectId: row.projectId,
                expectedChunks: row.expectedChunks ?? 0,
                attempt: row.attempts,
                token,
            },
        };

    // Only a job that keeps killing its worker gets here: normal failures end in failClaim().
    const exhausted = await db
        .update(videos)
        .set({
            status: "failed",
            claimToken: null,
            lastError: "The worker died on every attempt",
        })
        .where(and(eq(videos.id, videoId), isClaimable, gte(videos.attempts, MAX_ATTEMPTS)))
        .returning({ id: videos.id });

    if (exhausted.length > 0)
        return { result: "exhausted" };

    const [running] = await db
        .select({ id: videos.id })
        .from(videos)
        .where(and(eq(videos.id, videoId), eq(videos.status, "stitching")));
    return { result: running ? "busy" : "finished" };
}

/** Only writes while the job is still ours. Returns false if it isn't. */
async function updateClaim(claim: Claim, values: PgUpdateSetSource<typeof videos>): Promise<boolean> {
    const rows = await db
        .update(videos)
        .set(values)
        .where(and(eq(videos.id, claim.videoId), eq(videos.claimToken, claim.token)))
        .returning({ id: videos.id });
    return rows.length > 0;
}

export const sendHeartbeat = (claim: Claim) =>
    updateClaim(claim, { heartbeatAt: sql`now()` });

export const completeClaim = (claim: Claim) =>
    updateClaim(claim, { status: "done", claimToken: null, lastError: null });

export const failClaim = (claim: Claim, status: "incomplete" | "failed", error: string) =>
    updateClaim(claim, { status, claimToken: null, lastError: error });

/** The retry queue delivers the job after the delay. The sweeper is the backup. */
export const scheduleRetry = (claim: Claim, delaySeconds: number, error: string) =>
    updateClaim(claim, {
        status: "pending_stitch",
        claimToken: null,
        lastError: error,
        publishAfter: secondsFromNow(delaySeconds + REPUBLISH_SECONDS),
    });

/** Hands the job back on shutdown, without using up an attempt. */
export const releaseClaim = (claim: Claim) =>
    updateClaim(claim, {
        status: "pending_stitch",
        claimToken: null,
        publishAfter: null,
        attempts: sql`greatest(${videos.attempts} - 1, 0)`,
    });

/** Reserves every job that needs publishing, so several sweepers don't publish the same one. */
export async function takeDueVideos(): Promise<number[]> {
    const rows = await db
        .update(videos)
        .set({ publishAfter: secondsFromNow(REPUBLISH_SECONDS) })
        .where(
            and(
                isClaimable,
                or(sql`${videos.publishAfter} is null`, sql`${videos.publishAfter} <= now()`),
            ),
        )
        .returning({ id: videos.id });
    return rows.map((row) => row.id);
}

/** Publishing failed, so let the next sweep try again right away. */
export async function undoTake(videoId: number) {
    await db
        .update(videos)
        .set({ publishAfter: null })
        .where(and(eq(videos.id, videoId), isClaimable));
}

/**
 * Recordings whose tab was closed never send their chunk count. Once no chunk has arrived for a
 * while, stitch what is there. created_at and uploaded_at have no time zone, hence localtimestamp.
 */
export async function closeAbandonedRecordings(): Promise<number[]> {
    const cutoff = sql`localtimestamp - make_interval(mins => ${ABANDONED_MINUTES})`;
    const chunks = sql`from ${videoChunks} where ${videoChunks.videoId} = ${videos.id}`;
    const rows = await db
        .update(videos)
        .set({
            status: sql`case when exists (select 1 ${chunks}) then 'pending_stitch' else 'incomplete' end`,
            expectedChunks: sql`(select coalesce(max(${videoChunks.chunkIndex}) + 1, 0) ${chunks})`,
        })
        .where(
            and(
                eq(videos.status, "recording"),
                sql`${videos.createdAt} < ${cutoff}`,
                sql`not exists (select 1 ${chunks} and ${videoChunks.uploadedAt} >= ${cutoff})`,
            ),
        )
        .returning({ id: videos.id });
    return rows.map((row) => row.id);
}
