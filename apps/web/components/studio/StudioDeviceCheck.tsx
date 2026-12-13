"use client";

import { ArrowRight, Mic, Settings } from "lucide-react";
import React from "react";
import { WaveformPreview } from "../WaveformPreview";

interface StudioDeviceCheckProps {
  onOpenSettings: () => void;
  onJoinStudio: () => void;
}

export const StudioDeviceCheck: React.FC<StudioDeviceCheckProps> = ({
  onOpenSettings,
  onJoinStudio,
}) => {
  return (
    <div className="max-w-xl w-full bg-surface border border-border rounded-2xl p-8 space-y-6 animate-fade">
      <div className="space-y-1">
        <span className="text-[11px] uppercase tracking-widest font-label text-muted">
          Pre-flight Check
        </span>
        <h2 className="text-4xl leading-none font-display text-foreground">
          Enter Recording Studio
        </h2>
        <p className="text-xs text-muted">
          Check your camera and microphone levels before going live.
        </p>
      </div>

      {/* Camera Preview */}
      <div className="relative aspect-video rounded-xl theme-dark bg-surface border border-border flex items-center justify-center overflow-hidden">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-ink to-soft mx-auto flex items-center justify-center text-foreground text-lg font-light">
            AR
          </div>
          <div className="text-xs font-label text-muted">
            Camera Feed (1080p 60fps)
          </div>
        </div>

        <div className="absolute bottom-3 left-3 px-2 py-1 rounded bg-ink/75 backdrop-blur text-[10px] font-label text-white/80">
          Alex Rivers · Host
        </div>
      </div>

      {/* Live Audio Meter */}
      <div className="p-3.5 rounded-lg bg-surface border border-border flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-soft">
          <Mic className="w-4 h-4 text-success" />
          <span>Microphone Signal Level</span>
        </div>
        <WaveformPreview
          bars={24}
          height={18}
          activeColor="#2B7A4B"
          inactiveColor="var(--color-border-strong)"
          progress={0.7}
          animated
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onOpenSettings}
          className="text-xs text-muted hover:text-foreground flex items-center gap-1.5 cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Audio/Video Settings</span>
        </button>

        <button
          type="button"
          onClick={onJoinStudio}
          className="px-6 py-2.5 bg-primary text-white font-medium text-xs rounded-full hover:bg-primary-hover transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>Join Studio Room</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
