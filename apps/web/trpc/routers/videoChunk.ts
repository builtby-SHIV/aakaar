import z from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";
import { withDb } from "@repo/lib/safe-db";
import { db, videoChunks } from "@repo/database";
import { chunkKey } from "../../lib/r2-keys";
import { assertVideoAccess } from "./assertproject-access";

export const videoChunkRouter = createTRPCRouter({
    createChunk: protectedProcedure
        .input(
            z.object({
                videoId: z.number().int().positive(),
                chunkIndex: z.number().int().min(0).max(99_999_999),
                byteSize: z.number().int().nonnegative()
            })
        )
        .mutation(async ({ input, ctx }) => {
            const { projectId } = await assertVideoAccess(input.videoId, ctx.session.user.id);
            await withDb(() =>
                db
                    .insert(videoChunks)
                    .values({
                        videoId: input.videoId,
                        chunkIndex: input.chunkIndex,
                        r2Key: chunkKey(projectId, input.videoId, input.chunkIndex),
                        byteSize: input.byteSize
                    })
                    // The client repeats this call when a response gets lost.
                    .onConflictDoNothing()
            )
        })
})
