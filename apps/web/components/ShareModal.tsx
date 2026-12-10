"use client";

import React, { useState } from "react";
import { X, Copy, Check,  Radio } from "lucide-react";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomId?: string;
}

export function ShareModal({ isOpen, onClose, roomId = "ep-14-live" }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/video-meet/lobby?room=${roomId}` : `https://aakaar.studio/video-meet/lobby?room=${roomId}`;

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade">
      <div className="bg-surface border border-border rounded-xl max-w-md w-full p-6 space-y-6 text-foreground">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-label uppercase tracking-widest text-primary-ink">WEBRTC SESSION INVITE</span>
            <h3 className="text-base font-medium text-foreground tracking-tight">Invite Guests to Studio</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded text-muted hover:text-foreground hover:bg-surface-hover">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-muted leading-relaxed">
          Zero software installation. Guests click the tokenized link, perform their hardware check, and establish a peer-isolated WebRTC connection with 48kHz audio capture.
        </p>

        {/* Link input */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-label text-muted uppercase">Studio Endpoint URL</label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="w-full text-xs font-label p-2 bg-background border border-border rounded text-foreground select-all outline-none"
            />
            <button
              onClick={handleCopy}
              className="px-3.5 py-2 bg-primary hover:bg-primary-hover text-white rounded-full text-xs font-medium transition-all flex items-center gap-1.5 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </div>

        {/* Info pills */}
        <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] font-label text-muted">
          <span className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-success" />
          </span>
          <span>Max 8 Peers</span>
        </div>
      </div>
    </div>
  );
}
