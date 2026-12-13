"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download, Play } from "lucide-react";
import { handleTRPCError } from "../../lib/handle-error";
import { useTRPC } from "../../trpc/client";
import { Navbar } from "../Navbar";

const STATUS: Record<string, { label: string; style: string }> = {
    recording: { label: "Recording", style: "text-rec" },
    pending_stitch: { label: "Waiting to process", style: "text-muted" },
    stitching: { label: "Processing", style: "text-muted" },
    done: { label: "Ready", style: "text-success" },
    incomplete: { label: "Parts are missing", style: "text-warning" },
    failed: { label: "Processing failed", style: "text-rec" },
};

const isProcessing = (status: string) => status === "pending_stitch" || status === "stitching";

const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export function RecordingsView({ projectId }: { projectId: number }) {
    const trpc = useTRPC();
    const project = useQuery(trpc.project.getById.queryOptions({ projectId }));
    const recordings = useQuery({
        ...trpc.video.list.queryOptions({ projectId }),
        refetchInterval: (query) =>
            query.state.data?.some((video) => isProcessing(video.status)) ? 10_000 : false,
    });

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar mode="app" />
            <main className="max-w-5xl mx-auto px-6 py-12 space-y-8">
                <div className="space-y-3">
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-foreground transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        All projects
                    </Link>
                    <h1 className="text-3xl font-display text-balance wrap-anywhere">
                        {project.data?.name ?? "Recordings"}
                    </h1>
                    <p className="text-sm text-muted">
                        Everyone in this project can watch and download every track.
                    </p>
                </div>

                {recordings.isPending && <p className="text-sm text-muted">Loading recordings…</p>}
                {recordings.error && (
                    <p role="alert" className="text-sm text-rec">
                        {handleTRPCError(recordings.error).message}
                    </p>
                )}
                {recordings.data?.length === 0 && (
                    <div className="rounded-xl border border-border bg-surface p-8 space-y-3">
                        <p className="text-sm">No recordings yet.</p>
                        <Link
                            href={`/video-meet/lobby?room=${projectId}`}
                            className="text-sm font-medium text-primary-ink hover:underline"
                        >
                            Open the studio to record one
                        </Link>
                    </div>
                )}
                {!!recordings.data?.length && (
                    <ul className="rounded-xl border border-border bg-surface divide-y divide-border">
                        {recordings.data.map((video) => (
                            <RecordingItem key={video.id} projectId={projectId} video={video} />
                        ))}
                    </ul>
                )}
            </main>
        </div>
    );
}

interface RecordingItemProps {
    projectId: number;
    video: { id: number; recordedBy: string; status: string; createdAt: string };
}

function RecordingItem({ projectId, video }: RecordingItemProps) {
    const trpc = useTRPC();
    const [isOpen, setIsOpen] = useState(false);
    const links = useQuery({
        ...trpc.video.getLinks.queryOptions({ projectId, videoId: video.id }),
        enabled: isOpen,
        retry: false,
        // A new link would restart the player, so keep the first one while the page is open.
        staleTime: Infinity,
    });
    const status = STATUS[video.status];

    return (
        <li className="px-4 sm:px-6 py-4 space-y-4">
            <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                    <p className="text-sm font-medium truncate">{video.recordedBy}</p>
                    <p className="text-xs text-muted">
                        {formatDate(video.createdAt)} ·{" "}
                        <span className={status?.style}>{status?.label ?? video.status}</span>
                    </p>
                </div>
                {video.status === "done" && (
                    <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen((open) => !open)}
                        className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border border-border hover:border-primary transition-colors cursor-pointer"
                    >
                        <Play className="w-3.5 h-3.5" />
                        {isOpen ? "Close" : "Open"}
                    </button>
                )}
            </div>

            {isOpen && links.isPending && <p className="text-xs text-muted">Loading video…</p>}
            {isOpen && links.error && (
                <p role="alert" className="text-xs text-rec">
                    {handleTRPCError(links.error).message}
                </p>
            )}
            {isOpen && links.data && (
                <div className="space-y-3">
                    <video
                        controls
                        preload="metadata"
                        src={links.data.watchUrl}
                        aria-label={`Recording by ${video.recordedBy}`}
                        className="w-full max-h-[70vh] rounded-lg bg-black"
                    />
                    <a
                        href={links.data.downloadUrl}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-ink hover:underline"
                    >
                        <Download className="w-3.5 h-3.5" />
                        Download
                    </a>
                </div>
            )}
        </li>
    );
}
