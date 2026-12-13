import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { ENV } from "./env";

/**
 * Project ids count up, so a link with only an id can be guessed. The invite code proves that the
 * link came from someone already in the project. It is derived, so nothing needs to be stored.
 */
export const createInviteCode = (projectId: number) =>
    createHmac("sha256", ENV.AUTH_SECRET)
        .update(`project-invite:${projectId}`)
        .digest("base64url");

export function isValidInvite(projectId: number, code: string | undefined): boolean {
    if (!code)
        return false;
    const expected = Buffer.from(createInviteCode(projectId));
    const received = Buffer.from(code);
    return expected.length === received.length && timingSafeEqual(expected, received);
}
