"use client";

import { ArrowLeft, Shield, Radio } from "lucide-react";
import Link from "next/link";
import React from "react";
import { Logo } from "../Logo";

export function VideoMeetStartView() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between p-6">
      {/* Top Bar */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Logo size="md" href="/" />
        <Link
          href="/dashboard"
          className="text-xs font-label text-muted hover:text-foreground flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>
      </header>

      {/* Center Form Card */}
      <main className="max-w-md w-full mx-auto my-auto p-8 rounded-2xl border border-border bg-surface space-y-6 animate-fade">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-primary-ink" />
            <span className="text-[10px] uppercase tracking-widest font-label text-primary-ink">
              LIVEKIT WEBRTC STUDIO
            </span>
          </div>
          <h1 className="text-4xl leading-none font-display text-foreground">
            Video Meetings
          </h1>
          <p className="text-xs text-muted leading-relaxed">
            Video calls can only be initiated by creating or opening a project from your workspace dashboard. Each project generates a dedicated, persistent studio session.
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/dashboard"
            className="w-full py-3 bg-primary hover:bg-primary-hover text-white font-medium text-xs rounded-lg transition-all flex items-center justify-center gap-2 font-label"
          >
            <span>Go to Dashboard to Start Session</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] font-label text-muted">
          <span className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-success" />
            <span>Project-Backed Sessions</span>
          </span>
          <span>Zero Installs</span>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl w-full mx-auto text-center text-xs text-muted font-label">
        Aakaar Studio Engine · Low-Latency WebRTC & MediaStream Capture
      </footer>
    </div>
  );
}
