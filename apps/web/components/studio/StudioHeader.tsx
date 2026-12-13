"use client";

import { ArrowLeft, Pause, UserPlus } from "lucide-react";
import Link from "next/link";
import React from "react";
import { StudioState } from "./types";

interface StudioHeaderProps {
  roomId: string;
  studioState: StudioState;
  seconds: number;
  formatTimer: (seconds: number) => string;
  onInviteGuest: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  roomId,
  studioState,
  seconds,
  formatTimer,
  onInviteGuest,
}) => {
  return (
    <header className="h-14 px-6 border-b border-border bg-surface flex items-center justify-between z-20">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="p-1.5 rounded text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
          title="Exit Studio"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-medium text-xs tracking-tight text-foreground">
            Studio: {roomId}
          </span>
          <span className="text-xs text-muted font-label hidden sm:inline">
            · Local 1080p Multitrack Active
          </span>
        </div>
      </div>

      {/* Center: Live Timer & Status */}
      <div className="flex items-center gap-3">
        {studioState === "recording" && (
          <div className="flex items-center gap-2 px-3 py-1 rounded bg-rec/10 text-rec text-xs font-label font-medium animate-fade">
            <span className="w-2 h-2 rounded-full bg-rec animate-rec-pulse" />
            <span>REC {formatTimer(seconds)}</span>
          </div>
        )}

        {studioState === "paused" && (
          <div className="flex items-center gap-2 px-3 py-1 rounded bg-warning/10 text-warning text-xs font-label font-medium">
            <Pause className="w-3 h-3" />
            <span>PAUSED {formatTimer(seconds)}</span>
          </div>
        )}

        {studioState === "device_check" && (
          <span className="text-xs font-label text-muted">
            Hardware Test & Lobby
          </span>
        )}

        {studioState === "waiting" && (
          <span className="text-xs font-label text-warning">
            Waiting for guest...
          </span>
        )}
      </div>

      {/* Right: Guest Invite */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onInviteGuest}
          className="text-xs font-medium px-3 py-1.5 rounded-full border border-border-strong hover:bg-surface-hover transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5 text-subtle" />
          <span>Invite Guest</span>
        </button>
      </div>
    </header>
  );
};
