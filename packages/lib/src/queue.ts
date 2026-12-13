/** Names shared by the web app, which sends jobs, and the video worker, which runs them. */
export const MEDIA_EXCHANGE = "media";
export const STITCH_KEY = "video.stitch";

export interface StitchJob {
    videoId: number;
}
