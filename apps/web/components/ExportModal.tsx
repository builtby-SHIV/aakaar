"use client";

import React, { useState, useEffect } from "react";
import { X, Download, Share2, Check, Video, Smartphone, Music, Terminal, Copy } from "lucide-react";

interface ExportModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectTitle?: string;
    duration?: string;
}

export function ExportModal({
    isOpen,
    onClose,
    projectTitle = "Designing In-Browser Workspaces · Ep. 12",
    duration = "34:18",
}: ExportModalProps) {
    const [selectedPreset, setSelectedPreset] = useState<"youtube" | "short" | "podcast">("youtube");
    const [resolution, setResolution] = useState<"4k" | "1080p">("1080p");
    const [burnCaptions, setBurnCaptions] = useState(true);
    const [noiseReduction, setNoiseReduction] = useState(true);
    
    const [exportState, setExportState] = useState<"idle" | "rendering" | "completed">("idle");
    const [progress, setProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState("Compounding local video streams...");
    const [showCli, setShowCli] = useState(false);
    const [copiedCli, setCopiedCli] = useState(false);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (exportState === "rendering") {
        setProgress(0);
        interval = setInterval(() => {
            setProgress((prev) => {
            if (prev >= 100) {
                clearInterval(interval);
                setExportState("completed");
                return 100;
            }
            const next = prev + 4;
            if (next < 30) setCurrentStep("FFmpeg Wasm: compounding local camera tracks (1080p 60fps)...");
            else if (next < 65) setCurrentStep("Rasterizing editorial typography overlays & timing cues...");
            else if (next < 90) setCurrentStep("Normalizing 48 kHz 24-bit lossless PCM audio (-14 LUFS)...");
            else setCurrentStep("Packaging finalized MP4 stream container...");
            return next;
            });
        }, 110);
        }
        return () => clearInterval(interval);
    }, [exportState]);

    if (!isOpen) return null;

    const handleStartExport = () => {
        setExportState("rendering");
    };

    const handleReset = () => {
        setExportState("idle");
        setProgress(0);
        onClose();
    };

    const cliCommand = `curl -X POST https://api.aakaar.studio/v1/renders \\
    -H "Authorization: Bearer aka_live_99214" \\
    -d '{"preset":"${selectedPreset}","res":"${resolution}","audio":"48khz_pcm"}'`;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade">
        <div className="bg-surface border border-border rounded-xl max-w-lg w-full p-6 relative text-foreground">
            <button
            onClick={handleReset}
            className="absolute top-5 right-5 text-muted hover:text-foreground p-1 rounded hover:bg-surface-hover transition-colors"
            >
            <X className="w-4 h-4" />
            </button>

            {exportState === "idle" && (
            <div className="space-y-6">
                <div>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-widest font-label text-primary-ink bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                    RENDER PIPELINE
                    </span>
                    <span className="text-[10px] font-label text-muted">CLIENT-SIDE WASM</span>
                </div>
                <h3 className="text-lg font-medium text-foreground tracking-tight mt-1.5 font-sans">
                    {projectTitle}
                </h3>
                <p className="text-xs text-muted mt-0.5 font-label">Duration: {duration} · 2 isolated streams</p>
                </div>

                {/* Presets */}
                <div className="space-y-2">
                <label className="text-xs font-label text-muted uppercase tracking-wider">Target Preset</label>
                <div className="grid grid-cols-3 gap-2.5">
                    <button
                    type="button"
                    onClick={() => setSelectedPreset("youtube")}
                    className={`p-3 rounded-lg border text-left transition-all flex flex-col justify-between h-24 ${
                        selectedPreset === "youtube"
                        ? "border-primary bg-surface-hover text-foreground"
                        : "border-border hover:border-border-strong bg-background text-muted"
                    }`}
                    >
                    <Video className="w-4 h-4 text-primary-ink" />
                    <div>
                        <div className="text-xs font-medium text-foreground">YouTube Master</div>
                        <div className="text-[10px] text-muted font-label">16:9 Landscape</div>
                    </div>
                    </button>

                    <button
                    type="button"
                    onClick={() => setSelectedPreset("short")}
                    className={`p-3 rounded-lg border text-left transition-all flex flex-col justify-between h-24 ${
                        selectedPreset === "short"
                        ? "border-primary bg-surface-hover text-foreground"
                        : "border-border hover:border-border-strong bg-background text-muted"
                    }`}
                    >
                    <Smartphone className="w-4 h-4 text-primary-ink" />
                    <div>
                        <div className="text-xs font-medium text-foreground">Vertical Clip</div>
                        <div className="text-[10px] text-muted font-label">9:16 Social</div>
                    </div>
                    </button>

                    <button
                    type="button"
                    onClick={() => setSelectedPreset("podcast")}
                    className={`p-3 rounded-lg border text-left transition-all flex flex-col justify-between h-24 ${
                        selectedPreset === "podcast"
                        ? "border-primary bg-surface-hover text-foreground"
                        : "border-border hover:border-border-strong bg-background text-muted"
                    }`}
                    >
                    <Music className="w-4 h-4 text-primary-ink" />
                    <div>
                        <div className="text-xs font-medium text-foreground">Audio Stems</div>
                        <div className="text-[10px] text-muted font-label">48 kHz Lossless</div>
                    </div>
                    </button>
                </div>
                </div>

                {/* Technical Parameters */}
                <div className="space-y-3 pt-3 border-t border-border">
                <div className="flex items-center justify-between text-xs">
                    <span className="text-muted font-label">RESOLUTION</span>
                    <div className="flex items-center gap-1.5 bg-background p-0.5 rounded border border-border">
                    <button
                        onClick={() => setResolution("1080p")}
                        className={`px-2.5 py-1 rounded text-xs font-label transition-all ${
                        resolution === "1080p" ? "bg-surface-hover text-foreground font-medium" : "text-muted"
                        }`}
                    >
                        1080p FHD
                    </button>
                    <button
                        onClick={() => setResolution("4k")}
                        className={`px-2.5 py-1 rounded text-xs font-label transition-all ${
                        resolution === "4k" ? "bg-surface-hover text-foreground font-medium" : "text-muted"
                        }`}
                    >
                        4K UHD
                    </button>
                    </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                    <span className="text-muted font-label">BURN_IN_SUBTITLES</span>
                    <input
                    type="checkbox"
                    checked={burnCaptions}
                    onChange={(e) => setBurnCaptions(e.target.checked)}
                    className="accent-primary w-4 h-4 cursor-pointer"
                    />
                </div>

                <div className="flex items-center justify-between text-xs">
                    <span className="text-muted font-label">STUDIO_EQ_LEVELING (-14 LUFS)</span>
                    <input
                    type="checkbox"
                    checked={noiseReduction}
                    onChange={(e) => setNoiseReduction(e.target.checked)}
                    className="accent-primary w-4 h-4 cursor-pointer"
                    />
                </div>

                {/* CLI Command Toggle */}
                <div className="pt-2">
                    <button
                    type="button"
                    onClick={() => setShowCli(!showCli)}
                    className="text-[11px] font-label text-muted hover:text-foreground flex items-center gap-1.5 transition-colors"
                    >
                    <Terminal className="w-3 h-3 text-primary-ink" />
                    <span>{showCli ? "Hide cURL command" : "Show cURL API call"}</span>
                    </button>

                    {showCli && (
                    <div className="mt-2 p-2.5 rounded bg-background border border-border relative">
                        <pre className="text-[10px] font-mono text-success overflow-x-auto select-all">
                        {cliCommand}
                        </pre>
                        <button
                        onClick={() => {
                            navigator.clipboard.writeText(cliCommand);
                            setCopiedCli(true);
                            setTimeout(() => setCopiedCli(false), 2000);
                        }}
                        className="absolute top-2 right-2 p-1 text-muted hover:text-foreground bg-surface rounded border border-border"
                        >
                        {copiedCli ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
                        </button>
                    </div>
                    )}
                </div>
                </div>

                {/* Actions */}
                <div className="pt-4 flex items-center justify-end gap-3 border-t border-border">
                <button
                    onClick={onClose}
                    className="px-3.5 py-1.5 text-xs text-muted hover:text-foreground transition-colors font-label"
                >
                    Cancel
                </button>
                <button
                    onClick={handleStartExport}
                    className="px-4 py-2 text-xs font-medium bg-primary hover:bg-primary-hover text-white rounded-full transition-all flex items-center gap-1.5"
                >
                    <span>Compile & Export</span>
                </button>
                </div>
            </div>
            )}

            {exportState === "rendering" && (
            <div className="py-8 space-y-6 text-center">
                <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
                
                <div className="space-y-2">
                <span className="text-[10px] font-label uppercase tracking-wider text-primary-ink">WASM Pipeline Active</span>
                <h4 className="text-base font-medium text-foreground">Encoding Master Container...</h4>
                <p className="text-xs text-muted font-label h-4 truncate">{currentStep}</p>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5 max-w-xs mx-auto">
                <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
                    <div
                    className="h-full bg-primary transition-all duration-150"
                    style={{ width: `${progress}%` }}
                    />
                </div>
                <div className="flex justify-between text-[11px] font-label text-muted">
                    <span>Progress</span>
                    <span className="text-foreground">{progress}%</span>
                </div>
                </div>
            </div>
            )}

            {exportState === "completed" && (
            <div className="py-6 space-y-6 text-center animate-fade">
                <div className="w-12 h-12 rounded-full bg-success/10 border border-success/25 text-success flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
                </div>

                <div className="space-y-1">
                <span className="text-[10px] font-label text-success uppercase tracking-widest">Master Ready</span>
                <h4 className="text-lg font-medium text-foreground">Export Complete</h4>
                <p className="text-xs text-muted font-label">
                    1080p ProRes / H.264 · 48 kHz PCM Stereo · 1.2 GB
                </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                    href="#download"
                    onClick={(e) => {
                    e.preventDefault();
                    alert("Downloading master: " + projectTitle.toLowerCase().replace(/\s+/g, "_") + ".mp4");
                    }}
                    className="w-full sm:w-auto px-5 py-2 text-xs font-medium bg-primary hover:bg-primary-hover text-white rounded-full transition-all flex items-center justify-center gap-2"
                >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Master (.mp4)</span>
                </a>

                <button
                    onClick={() => alert("Permanent share URL copied: https://aakaar.studio/stream/ep12")}
                    className="w-full sm:w-auto px-4 py-2 text-xs font-medium border border-border bg-surface-hover hover:bg-surface-elevated text-foreground rounded-full transition-all flex items-center justify-center gap-2 font-label"
                >
                    <Share2 className="w-3.5 h-3.5 text-muted" />
                    <span>Copy Stream URL</span>
                </button>
                </div>
            </div>
            )}
        </div>
        </div>
    );
}
