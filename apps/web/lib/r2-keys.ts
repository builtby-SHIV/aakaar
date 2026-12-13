// The video worker builds the same paths in apps/video-worker/src/storage.ts.
export const videoKey = (projectId: number, videoId: number) =>
    `projects/${projectId}/videos/${videoId}`;

export const chunkKey = (projectId: number, videoId: number, chunkIndex: number) =>
    `${videoKey(projectId, videoId)}/chunks/${String(chunkIndex).padStart(8, "0")}.webm`;
