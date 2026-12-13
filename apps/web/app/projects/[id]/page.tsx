import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecordingsView } from "../../../components/recordings/RecordingsView";
import { requireProjectPage } from "../../../lib/require-user";

export const metadata: Metadata = {
    title: "Recordings | Aakaar",
    description: "Watch and download every track recorded in this project.",
};

export default async function RecordingsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    if (!/^[1-9]\d{0,8}$/.test(id))
        notFound();
    await requireProjectPage(id, `/projects/${id}`);
    return <RecordingsView projectId={Number(id)} />;
}
