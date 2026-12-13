import { AccessToken } from "livekit-server-sdk";
import { z } from "zod";
import { ENV } from "../../lib/env";
import { createTRPCRouter, protectedProcedure } from "../init";
import { ExternalServiceError } from "@repo/lib/errors";
import { assertProjectAccess } from "./assertproject-access";

export const meetingRouter = createTRPCRouter({
    getToken: protectedProcedure
        .input(
            z.object({
                projectId: z.number().int().positive(),
                participantName: z.string().trim().min(1).max(100),
            }),
        )
        .mutation(async ({ input, ctx }) => {
            await assertProjectAccess(input.projectId, ctx.session.user.id);
            try {
                if (!ENV.LIVEKIT_API_KEY || !ENV.LIVEKIT_API_SECRET) {
                    throw new ExternalServiceError("LiveKit", {
                        clientMessage: "LiveKit server credentials are not configured on the server",
                    });
                }

                const token = new AccessToken(
                    ENV.LIVEKIT_API_KEY,
                    ENV.LIVEKIT_API_SECRET,
                    {
                        // LiveKit removes whoever already uses an identity, so it can't be a typed-in name.
                        identity: ctx.session.user.id,
                        name: input.participantName,
                    },
                );
                token.addGrant({
                    roomJoin: true,
                    room: String(input.projectId),
                    canPublish: true,
                    canSubscribe: true,
                });

                return {
                    token: await token.toJwt(),
                    serverUrl: ENV.LIVEKIT_URL,
                };
            } catch (error) {
                if (error instanceof ExternalServiceError) throw error;
                throw new ExternalServiceError("LiveKit", {
                    cause: error,
                    clientMessage: "Failed to create meeting session token. Please try again.",
                });
            }
    }),
});
