import z from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "../../lib/s3_config";
import { chunkKey } from "../../lib/r2-keys";
import { ExternalServiceError } from "@repo/lib/errors";
import { assertVideoAccess } from "./assertproject-access";

export const recordingRouter = createTRPCRouter({
    getUploadUrl: protectedProcedure
        .input(
            z.object({
                videoId: z.number().int().positive(),
                chunkIndex: z.number().int().min(0).max(99_999_999),
                mimeType: z.string().regex(/^video\/(webm|mp4|x-matroska)(;|$)/, "Unsupported recording format"),
            }),
        )
        .mutation(async ({ input, ctx }) => {
            const { projectId } = await assertVideoAccess(input.videoId, ctx.session.user.id);

            try {
                const uploadUrl = await getSignedUrl(
                    s3,
                    new PutObjectCommand({
                        Bucket: "aakaar",
                        Key: chunkKey(projectId, input.videoId, input.chunkIndex),
                        ContentType: input.mimeType,
                    }),
                    { expiresIn: 300 },
                );

                return { uploadUrl };
            } 
            catch (error) {
                throw new ExternalServiceError("Storage Service", {
                    cause: error,
                    clientMessage: "Recording cannot be done right now. Please try again later.",
                });
            }
        }),
});
