"use client";

import { Pause, Play } from "lucide-react";
import React, { useState } from "react";
import { WaveformPreview } from "../WaveformPreview";
import { AspectRatio, CaptionItem, CaptionPosition, LayoutMode, EditorOperation } from "./types";
import { EditorToolRail } from "./EditorToolRail";
import { VideoOverlays } from "./VideoOverlays";

interface EditorPreviewCanvasProps {
  aspectRatio: AspectRatio;
  layoutMode: LayoutMode;
  showWatermark: boolean;
  isPlaying: boolean;
  currentTime: number;
  totalDuration: number;
  currentCaption?: CaptionItem;
  captionPosition: CaptionPosition;
  onTogglePlay: () => void;
  operations: EditorOperation[];
  selectedOperationId: string | null;
  onUpdateOperation: (id: string, updates: Partial<EditorOperation>) => void;
  onSelectOperation: (id: string | null) => void;
}

export const EditorPreviewCanvas: React.FC<EditorPreviewCanvasProps> = ({
  aspectRatio,
  layoutMode,
  showWatermark,
  isPlaying,
  currentTime,
  totalDuration,
  currentCaption,
  captionPosition,
  onTogglePlay,
  operations,
  selectedOperationId,
  onUpdateOperation,
  onSelectOperation,
}) => {
  const [railActiveTool, setRailActiveTool] = useState<string | null>(null);

  return (
    <main className="flex-1 bg-background flex items-center justify-center p-6 relative overflow-hidden">
      <div
        className={`transition-all duration-300 relative rounded-xl overflow-hidden theme-dark border border-border bg-surface flex flex-col justify-between group ${
          aspectRatio === "16:9"
            ? "w-full max-w-4xl aspect-video"
            : aspectRatio === "9:16"
              ? "h-full max-h-[82vh] aspect-[9/16]"
              : "w-full max-w-lg aspect-square"
        }`}
      >
        {/* Top Watermark / Brand Badge */}
        {showWatermark && (
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-2.5 py-1 rounded bg-ink/75 backdrop-blur-md border border-white/10 text-white text-xs font-label">
            <span className="w-1.5 h-1.5 rounded-full bg-rec animate-pulse" />
            <span>AAKAAR EP.14</span>
          </div>
        )}

        {/* Video Canvas Central Play Button Overlay */}
        <button
          type="button"
          onClick={onTogglePlay}
          className={`absolute inset-0 z-20 flex items-center justify-center bg-black/20 backdrop-blur-[1px] transition-opacity cursor-pointer ${
            isPlaying ? "opacity-0 hover:opacity-100" : "opacity-100"
          }`}
          title={isPlaying ? "Pause Video" : "Play Video"}
        >
          <div className="w-16 h-16 rounded-full bg-ink/75 border border-white/25 text-white flex items-center justify-center hover:scale-110 transition-transform">
            {isPlaying ? (
              <Pause className="w-7 h-7" />
            ) : (
              <Play className="w-7 h-7 ml-1" />
            )}
          </div>
        </button>

        <VideoOverlays
          currentTime={currentTime}
          operations={operations}
          selectedOperationId={selectedOperationId}
          onUpdateOperation={onUpdateOperation}
          onSelectOperation={onSelectOperation}
        />

        <EditorToolRail
          activeTool={railActiveTool}
          onSelectTool={setRailActiveTool}
        />

        {/* Video Streams based on layoutMode */}
        <div className="w-full h-full p-3 flex gap-3 items-center justify-center relative">
          {layoutMode === "split" && (
            <div className="w-full h-full grid grid-cols-2 gap-3">
              {/* Host Screen */}
              <div className="h-full rounded-lg bg-surface border border-border flex flex-col justify-between p-3 relative overflow-hidden">
                <div className="flex items-center justify-between z-10">
                  <span className="text-[11px] font-label text-soft">
                    Alex Rivers (Host)
                  </span>
                  <span className="text-[10px] font-label text-violet-ink">
                    1080p Local
                  </span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-ink to-soft flex items-center justify-center text-white text-lg font-light">
                    AR
                  </div>
                </div>
                <div className="z-10 flex items-center justify-between">
                  <WaveformPreview
                    bars={18}
                    height={14}
                    activeColor="#60A5FA"
                    inactiveColor="#3B82F6/30"
                    progress={currentTime / totalDuration}
                    animated={isPlaying}
                  />
                  <span className="text-[10px] font-label text-muted">
                    -14 LUFS
                  </span>
                </div>
              </div>

              {/* Guest Screen */}
              <div className="h-full rounded-lg bg-surface border border-border flex flex-col justify-between p-3 relative overflow-hidden">
                <div className="flex items-center justify-between z-10">
                  <span className="text-[11px] font-label text-soft">
                    Elena Chen (Guest)
                  </span>
                  <span className="text-[10px] font-label text-success">
                    1080p Local
                  </span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-violet-ink to-violet flex items-center justify-center text-white text-lg font-light">
                    EC
                  </div>
                </div>
                <div className="z-10 flex items-center justify-between">
                  <WaveformPreview
                    bars={18}
                    height={14}
                    activeColor="#34D399"
                    inactiveColor="#10B981/30"
                    progress={currentTime / totalDuration}
                    animated={isPlaying}
                  />
                  <span className="text-[10px] font-label text-muted">
                    -14 LUFS
                  </span>
                </div>
              </div>
            </div>
          )}

          {layoutMode === "host" && (
            <div className="w-full h-full rounded-lg bg-surface border border-border flex flex-col justify-between p-4 relative overflow-hidden">
              <span className="text-xs font-label text-soft z-10">
                Alex Rivers (Speaker Focus)
              </span>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-ink to-soft flex items-center justify-center text-white text-2xl font-light">
                  AR
                </div>
              </div>
              <div className="z-10 flex items-center justify-between">
                <WaveformPreview
                  bars={24}
                  height={14}
                  activeColor="#60A5FA"
                  inactiveColor="#3B82F6/30"
                  progress={currentTime / totalDuration}
                  animated={isPlaying}
                />
              </div>
            </div>
          )}

          {layoutMode === "guest" && (
            <div className="w-full h-full rounded-lg bg-surface border border-border flex flex-col justify-between p-4 relative overflow-hidden">
              <span className="text-xs font-label text-soft z-10">
                Elena Chen (Speaker Focus)
              </span>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-violet-ink to-violet flex items-center justify-center text-white text-2xl font-light">
                  EC
                </div>
              </div>
              <div className="z-10 flex items-center justify-between">
                <WaveformPreview
                  bars={24}
                  height={14}
                  activeColor="#34D399"
                  inactiveColor="#10B981/30"
                  progress={currentTime / totalDuration}
                  animated={isPlaying}
                />
              </div>
            </div>
          )}

          {layoutMode === "pip" && (
            <div className="w-full h-full rounded-lg bg-surface border border-border p-4 relative overflow-hidden">
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-ink to-soft flex items-center justify-center text-white text-xl">
                  AR
                </div>
              </div>

              {/* PiP Overlay */}
              <div className="absolute bottom-4 right-4 w-36 aspect-video rounded-md bg-surface border border-border flex items-center justify-center">
                <span className="text-[10px] font-label text-soft">
                  Elena Chen (Guest)
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Live Burned-in Caption Overlay */}
        {currentCaption && (
          <div
            className={`absolute left-1/2 -translate-x-1/2 px-6 py-2.5 rounded-lg bg-ink/75 backdrop-blur-md border border-white/10 text-white text-center max-w-[85%] z-20 transition-all ${
              captionPosition === "bottom"
                ? "bottom-8"
                : captionPosition === "middle"
                  ? "top-1/2 -translate-y-1/2"
                  : "top-8"
            }`}
          >
            <p className="text-sm sm:text-base font-normal tracking-tight leading-snug">
              <span className="text-primary-ink font-medium mr-1.5 font-label text-xs">
                [{currentCaption.speaker}]:
              </span>
              &ldquo;{currentCaption.text}&rdquo;
            </p>
          </div>
        )}
      </div>
    </main>
  );
};
