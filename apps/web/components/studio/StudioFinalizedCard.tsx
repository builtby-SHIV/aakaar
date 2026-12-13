import { ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import React from "react";

interface StudioFinalizedCardProps {
  roomId: string;
  seconds: number;
  formatTimer: (seconds: number) => string;
}

export const StudioFinalizedCard: React.FC<StudioFinalizedCardProps> = ({
  roomId,
  seconds,
  formatTimer,
}) => {
  return (
    <div className="max-w-xl w-full bg-surface text-foreground border border-border rounded-2xl p-8 space-y-8 animate-fade">
      <div className="space-y-2">
        <span className="text-[11px] uppercase tracking-widest font-label text-success flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Recording Finalized</span>
        </span>
        <h2 className="text-5xl leading-none font-display text-foreground">
          Your recording is ready.
        </h2>
        <p className="text-sm text-muted leading-relaxed">
          All host and guest streams are aligned. Open the editor to refine
          layouts, burn captions, and export without leaving your browser.
        </p>
      </div>

      {/* Multitrack Diagnostics */}
      <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-background border border-border text-xs">
        <div className="space-y-1">
          <span className="text-muted font-label">Host Stream</span>
          <div className="font-medium text-foreground">1080p 60fps</div>
          <div className="text-[11px] text-muted font-label">
            {formatTimer(seconds)}
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-muted font-label">Guest Stream</span>
          <div className="font-medium text-foreground">1080p 60fps</div>
          <div className="text-[11px] text-muted font-label">
            {formatTimer(seconds)}
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-muted font-label">Master Audio</span>
          <div className="font-medium text-foreground">48 kHz WAV</div>
          <div className="text-[11px] text-success font-label">Synced 0ms</div>
        </div>
      </div>

      {/* CTAs */}
      <div className="flex items-center justify-between pt-2">
        <Link
          href="/dashboard"
          className="text-xs font-medium text-muted hover:text-foreground transition-colors"
        >
          Back to Dashboard
        </Link>

        <Link
          href={`/editor/${roomId}`}
          className="px-6 py-3 bg-primary text-white rounded-full font-medium text-xs hover:bg-primary-hover transition-all flex items-center gap-2"
        >
          <span>Open In-Browser Editor</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
