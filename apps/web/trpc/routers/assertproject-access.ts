import { and, eq, or } from "drizzle-orm";
import { withDb } from "@repo/lib/safe-db";
import { db, projects, projectParticipants, videos } from "@repo/database";
import { ForbiddenError } from "@repo/lib/errors";

/** True for the project's owner and for anyone who joined it. */
export async function hasProjectAccess(projectId: number, userId: string): Promise<boolean> {
    const result = await withDb(() =>
        db
            .select({ id: projects.id })
            .from(projects)
            .leftJoin(
                projectParticipants,
                and(
                    eq(projectParticipants.projectId, projects.id),
                    eq(projectParticipants.userId, userId),
                ),
            )
            .where(
                and(
                    eq(projects.id, projectId),
                    or(
                        eq(projects.userId, userId),
                        eq(projectParticipants.userId, userId),
                    ),
                ),
            )
            .limit(1),
    );
    return result.length > 0;
}

export async function assertProjectAccess(projectId: number, userId: string) {
    if (!(await hasProjectAccess(projectId, userId)))
        throw new ForbiddenError("You don't have access to this project");
}

/** Anyone in the video's project may use it. Returns that project's id. */
export async function assertVideoAccess(videoId: number, userId: string) {
    const [video] = await withDb(() =>
        db
            .select({ projectId: videos.projectId })
            .from(videos)
            .where(eq(videos.id, videoId))
            .limit(1),
    );
    if (!video || !(await hasProjectAccess(video.projectId, userId)))
        throw new ForbiddenError("You don't have access to this recording");
    return video;
}
