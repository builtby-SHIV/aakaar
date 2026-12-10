"use client";

import { Eyebrow } from "./primitives";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play, Smartphone, Square, Video } from "lucide-react";
import { WaveformPreview } from "../WaveformPreview";

export const InteractiveEditorDemoSection: React.FC = () => {
  const [layoutMode, setLayoutMode] = useState<"split" | "host" | "guest" | "vertical">("split");
  const [isPlaying, setIsPlaying] = useState(true);

  return (
    <section id="demo" className="py-24 lg:py-32 border-t border-border bg-background text-foreground relative">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border">
          <div className="space-y-5 max-w-2xl">
            <Eyebrow>Built-in editor</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.06] sm:text-5xl lg:text-[56px] text-foreground">
              Edit the episode where you recorded it.
            </h2>
            <p className="text-[15px] text-muted leading-relaxed">
              Switch layouts, style captions and trim the timeline without exporting a single file.
            </p>
          </div>
        </div>

        {/* Central Interactive Console */}
        <div className="border border-border rounded-xl bg-surface overflow-hidden">
          {/* Top Console Bar */}
          <div className="px-5 py-3 border-b border-border bg-surface-sunken flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rec" />
                <span className="w-2.5 h-2.5 rounded-full bg-warning" />
                <span className="w-2.5 h-2.5 rounded-full bg-success" />
              </div>
              <span className="text-xs font-label text-muted pl-2 border-l border-border">
                aakaar-live-studio // inspector
              </span>
            </div>

                        {(
              <div className="flex items-center gap-2 min-w-0 max-w-full">
                <span className="hidden sm:inline text-[11px] font-label text-muted">FRAMING:</span>
                <div className="flex items-center gap-1 bg-background p-0.5 rounded border border-border overflow-x-auto">
                  {[
                    { id: "split", label: "Split 16:9", icon: Video },
                    { id: "host", label: "Host Focus", icon: Square },
                    { id: "guest", label: "Guest Focus", icon: Square },
                    { id: "vertical", label: "9:16 Reel", icon: Smartphone },
                  ].map((preset) => {
                    const Icon = preset.icon;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setLayoutMode(preset.id as typeof layoutMode)}
                        className={`px-2.5 py-1 rounded text-[11px] font-label flex items-center gap-1 whitespace-nowrap shrink-0 transition-all ${
                          layoutMode === preset.id
                            ? "bg-surface-hover text-foreground font-medium"
                            : "text-muted hover:text-foreground"
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

          </div>

          {/* Body Content */}
          <div className="p-6">
            {(
              <div className="space-y-6">
                {/* Visual Canvas */}
                <div className="bg-background border border-border rounded-lg p-6 relative overflow-hidden">
                  <div className="max-w-3xl mx-auto">
                    {layoutMode === "split" && (
                      <div className="grid grid-cols-2 gap-4 aspect-video bg-surface-sunken rounded-lg p-3.5 border border-border items-center">
                        <div className="h-full rounded-md bg-surface-hover border border-border flex flex-col justify-between p-3">
                          <span className="text-[10px] font-label text-muted">Alex Rivers (Host)</span>
                          <div className="text-center font-label text-sm text-foreground">1080p60 LOCAL</div>
                          <WaveformPreview bars={18} height={14} activeColor="var(--color-primary)" inactiveColor="var(--color-border-strong)" progress={0.6} animated={isPlaying} />
                        </div>
                        <div className="h-full rounded-md bg-surface-hover border border-border flex flex-col justify-between p-3">
                          <span className="text-[10px] font-label text-muted">Elena Chen (Guest)</span>
                          <div className="text-center font-label text-sm text-foreground">1080p60 LOCAL</div>
                          <WaveformPreview bars={18} height={14} activeColor="var(--color-success)" inactiveColor="var(--color-border-strong)" progress={0.4} animated={isPlaying} />
                        </div>
                      </div>
                    )}

                    {layoutMode === "host" && (
                      <div className="aspect-video bg-surface-sunken rounded-lg p-6 border border-border flex flex-col justify-between">
                        <span className="text-xs font-label text-muted">Alex Rivers (Solo Active Speaker)</span>
                        <div className="text-center font-label text-lg text-foreground">1080p60 FULL-FRAME MASTER</div>
                        <WaveformPreview bars={36} height={16} activeColor="var(--color-primary)" inactiveColor="var(--color-border-strong)" progress={0.7} animated={isPlaying} />
                      </div>
                    )}

                    {layoutMode === "guest" && (
                      <div className="aspect-video bg-surface-sunken rounded-lg p-6 border border-border flex flex-col justify-between">
                        <span className="text-xs font-label text-muted">Elena Chen (Solo Active Speaker)</span>
                        <div className="text-center font-label text-lg text-foreground">1080p60 FULL-FRAME MASTER</div>
                        <WaveformPreview bars={36} height={16} activeColor="var(--color-success)" inactiveColor="var(--color-border-strong)" progress={0.5} animated={isPlaying} />
                      </div>
                    )}

                    {layoutMode === "vertical" && (
                      <div className="w-56 mx-auto aspect-[9/16] bg-surface-sunken rounded-xl p-3 border border-border flex flex-col justify-between">
                        <div className="h-[48%] rounded bg-surface-hover border border-border p-2 flex flex-col justify-between">
                          <span className="text-[9px] font-label text-muted">Host 9:16</span>
                          <span className="text-[10px] font-label text-center">Reframe</span>
                        </div>
                        <div className="h-[48%] rounded bg-surface-hover border border-border p-2 flex flex-col justify-between">
                          <span className="text-[9px] font-label text-muted">Guest 9:16</span>
                          <span className="text-[10px] font-label text-center">Reframe</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Live Timeline Control Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border text-xs font-label text-muted">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-7 h-7 rounded bg-primary hover:bg-primary-hover text-white flex items-center justify-center transition-colors"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                    </button>
                    <span className="text-foreground">00:14:02.1 / 00:38:40.0</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-background border border-border text-success">
                      AUDIO: -14.1 LUFS
                    </span>
                    <span className="px-2 py-0.5 rounded bg-background border border-border text-foreground">
                      AUTO_CAPTION: ACTIVE
                    </span>
                    <Link
                      href="/editor/demo"
                      className="inline-flex items-center gap-1 text-primary-ink hover:underline"
                    >
                      <span>Open Editor</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </section>
  );
};
