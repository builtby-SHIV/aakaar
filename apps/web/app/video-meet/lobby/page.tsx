import type { Metadata } from "next";
import { Suspense } from "react";
import { VideoMeetLobbyView } from "../../../components/video-meet";
import { requireUser } from "../../../lib/require-user";

export const metadata: Metadata = {
    title: "Studio Lobby | Aakaar",
    description: "Check your camera and microphone levels before joining the live session.",
};

export default async function Page({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const { room, invite } = await searchParams;
    const query = new URLSearchParams();
    if (typeof room === "string")
        query.set("room", room);
    if (typeof invite === "string")
        query.set("invite", invite);
    await requireUser(`/video-meet/lobby?${query}`);

    return (
        <Suspense fallback={<div className="min-h-screen bg-background" />}>
            <VideoMeetLobbyView />
        </Suspense>
    );
}
