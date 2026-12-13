import type { Metadata } from "next";
import { VideoMeetRoomView } from "../../../components/video-meet";
import { requireUser } from "../../../lib/require-user";

export const metadata: Metadata = {
    title: "Live Studio Session | Aakaar",
    description: "Live multitrack studio recording room.",
};

export default async function Page({
    params,
}: {
    params: Promise<{ "room-name": string }>;
}) {
    const { "room-name": room } = await params;
    await requireUser(`/video-meet/lobby?room=${room}`);
    return <VideoMeetRoomView />;
}
