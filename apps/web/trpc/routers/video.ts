import z from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";
import { withDb } from "@repo/lib/safe-db";
import { db, videos } from "@repo/database";
import { and, desc, eq, inArray, lt, ne, or } from "drizzle-orm";
import { GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ExternalServiceError, NotFoundError } from "@repo/lib/errors";
import { videoKey } from "../../lib/r2-keys";
import { s3 } from "../../lib/s3_config";
import { sendStitchJob } from "../../lib/queue";
import { assertProjectAccess } from "./assertproject-access";

const BUCKET = "aakaar";
// Long enough to watch a long recording: the player keeps using the same link while seeking.
const LINK_SECONDS = 4 * 60 * 60;

export const videoRouter = createTRPCRouter({
    /** Every recording in the project, for the host and guests alike. */
    list: protectedProcedure
        .input(z.object({ projectId: z.number().int().positive() }))
        .query(async ({ input, ctx }) => {
            await assertProjectAccess(input.projectId, ctx.session.user.id);
            const rows = await withDb(() =>
                db
                    .select({
                        id: videos.id,
                        name: videos.name,
                        status: videos.status,
                        createdAt: videos.createdAt,
                    })
                    .from(videos)
                    .where(and(eq(videos.projectId, input.projectId), ne(videos.status, "none")))
                    .orderBy(desc(videos.id))
            );
            return rows.map((row) => ({
                id: row.id,
                // The recorder names videos "person/project/timestamp".
                recordedBy: row.name?.split("/")[0] || "Recording",
                status: row.status,
                createdAt: row.createdAt.toISOString(),
            }));
        }),

    /** Temporary links to watch or download a finished recording. */
    getLinks: protectedProcedure
        .input(
            z.object({
                projectId: z.number().int().positive(),
                videoId: z.number().int().positive(),
            })
        )
        .query(async ({ input, ctx }) => {
            await assertProjectAccess(input.projectId, ctx.session.user.id);
            const [video] = await withDb(() =>
                db
                    .select({ id: videos.id })
                    .from(videos)
                    .where(
                        and(
                            eq(videos.id, input.videoId),
                            eq(videos.projectId, input.projectId),
                            eq(videos.status, "done")
                        )
                    )
            );
            if (!video)
                throw new NotFoundError("Finished recording");

            const file = { Bucket: BUCKET, Key: videoKey(input.projectId, input.videoId) };
            try {
                const { ContentType } = await s3.send(new HeadObjectCommand(file));
                const extension = ContentType === "video/mp4" ? "mp4" : "webm";
                const [watchUrl, downloadUrl] = await Promise.all([
                    getSignedUrl(s3, new GetObjectCommand(file), { expiresIn: LINK_SECONDS }),
                    getSignedUrl(
                        s3,
                        new GetObjectCommand({
                            ...file,
                            ResponseContentDisposition: `attachment; filename="recording-${input.videoId}.${extension}"`,
                        }),
                        { expiresIn: LINK_SECONDS }
                    ),
                ]);
                return { watchUrl, downloadUrl };
            } catch (error) {
                // Recordings made before the storage path changed are no longer found here.
                if (error instanceof Error && error.name === "NotFound")
                    throw new NotFoundError("The recording's file", { cause: error });
                throw new ExternalServiceError("Storage Service", {
                    cause: error,
                    clientMessage: "The recording can't be loaded right now. Please try again later.",
                });
            }
        }),

    createVideo: protectedProcedure
        .input(
            z.object({
                name: z.string().min(1).max(500),
                projectId: z.number(),
            })
        )
        .mutation(async ({ input, ctx }) => {
            await assertProjectAccess(input.projectId, ctx.session.user.id as string);
            const video = await withDb(() =>
                db
                    .insert(videos)
                    .values({
                        name: input.name,
                        projectId: input.projectId,
                        status: "recording",
                        expectedChunks: 0,
                    })
                    .returning({ id: videos.id })
            );
            return { id: video[0]?.id }
        }),

        // Marks a recording as ready in the database, then tells the video worker about it.
        finalizeRecording: protectedProcedure
            .input(
                z.object({
                    projectId: z.number(),
                    videoId: z.number(),
                    expectedChunks: z.number().int().nonnegative(),
                })
            )
            .mutation(async ({ input, ctx }) => {
                await assertProjectAccess(input.projectId, ctx.session.user.id);
                const updated = await withDb(() =>
                    db
                        .update(videos)
                        .set({
                            status: "pending_stitch",
                            expectedChunks: input.expectedChunks,
                            // Clearing the token stops a worker that started on an older, shorter version.
                            claimToken: null,
                            attempts: 0,
                            publishAfter: null,
                            lastError: null,
                        })
                        .where(
                            and(
                                eq(videos.id, input.videoId),
                                eq(videos.projectId, input.projectId),
                                // Repeating the same call must not restart a job that is running or done.
                                or(
                                    inArray(videos.status, ["recording", "incomplete", "failed"]),
                                    lt(videos.expectedChunks, input.expectedChunks)
                                )
                            )
                        )
                        .returning({ id: videos.id })
                );
                if (updated.length > 0)
                    await sendStitchJob({ videoId: input.videoId });
                return { queued: updated.length > 0 };
            })
    })