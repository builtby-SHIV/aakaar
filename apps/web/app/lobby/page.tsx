import { redirect } from "next/navigation";

export default async function Page({
    searchParams,
}: {
    searchParams: Promise<{ room?: string; invite?: string }>;
}) {
    const params = await searchParams;
    const query = new URLSearchParams();
    if (params.room)
        query.set("room", params.room);
    if (params.invite)
        query.set("invite", params.invite);
    redirect(`/video-meet/lobby?${query}`);
}
