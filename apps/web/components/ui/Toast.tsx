"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { toast, type ToastItem, type ToastType } from "../../lib/toast";

const ICONS: Record<ToastType, React.ComponentType<{ className?: string }>> = {
    error: AlertCircle,
    success: CheckCircle2,
    warning: AlertTriangle,
    info: Info,
};

const STYLES: Record<
    ToastType,
    {
        bg: string;
        border: string;
        iconColor: string;
        badgeBg: string;
        badgeText: string;
    }
> = {
    error: {
        bg: "bg-surface",
        border: "border-rec/40",
        iconColor: "text-rec",
        badgeBg: "bg-rec/15",
        badgeText: "text-rec",
    },
    success: {
        bg: "bg-surface",
        border: "border-success/40",
        iconColor: "text-success",
        badgeBg: "bg-success/15",
        badgeText: "text-success",
    },
    warning: {
        bg: "bg-surface",
        border: "border-warning/40",
        iconColor: "text-warning",
        badgeBg: "bg-warning/15",
        badgeText: "text-warning",
    },
    info: {
        bg: "bg-surface",
        border: "border-violet/40",
        iconColor: "text-violet",
        badgeBg: "bg-violet/15",
        badgeText: "text-violet",
    },
};

export function ToastContainer() {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    useEffect(() => {
        return toast.subscribe((updatedToasts) => {
            setToasts(updatedToasts);
        });
    }, []);

    if (toasts.length === 0) return null;

    return (
        <div
            aria-live="polite"
            aria-atomic="true"
            className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none px-4 sm:px-0"
        >
            {toasts.map((item) => {
                const Icon = ICONS[item.type];
                const style = STYLES[item.type];

                return (
                    <div
                        key={item.id}
                        role="alert"
                        className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border backdrop-blur-md transition-all duration-200 transform translate-y-0 opacity-100 ${style.bg} ${style.border}`}
                    >
                        <div className={`mt-0.5 p-1 rounded-lg ${style.badgeBg} ${style.iconColor} shrink-0`}>
                            <Icon className="w-4 h-4" />
                        </div>

                        <div className="flex-1 min-w-0 pr-2">
                            {item.title && (
                                <p className="text-xs font-semibold tracking-wide text-foreground mb-0.5">
                                    {item.title}
                                </p>
                            )}
                            <p className="text-xs text-soft leading-relaxed break-words font-label">
                                {item.message}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => toast.dismiss(item.id)}
                            aria-label="Dismiss notification"
                            className="text-muted hover:text-foreground p-1 rounded-md transition-colors shrink-0 cursor-pointer"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
