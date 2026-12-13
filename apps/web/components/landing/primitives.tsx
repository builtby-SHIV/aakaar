import Link from "next/link";
import React from "react";

/** Small uppercase label that opens a section. */
export function Eyebrow({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "dark" }) {
  return (
    <p
      className={`inline-flex items-center gap-2 font-label text-[11px] uppercase tracking-[0.14em] ${
        tone === "dark" ? "text-paper/60" : "text-muted"
      }`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
      {children}
    </p>
  );
}

type ButtonTone = "ink" | "paper" | "ghost-light" | "ghost-dark";

const TONES: Record<ButtonTone, string> = {
  ink: "bg-ink text-paper hover:bg-soft",
  paper: "bg-paper text-ink hover:bg-white",
  "ghost-light": "border border-border-strong text-foreground hover:bg-surface",
  "ghost-dark": "border border-white/20 text-paper hover:bg-white/10",
};

/** Rectangular, softly rounded call to action. */
export function ActionLink({
  href,
  tone = "ink",
  size = "md",
  children,
}: {
  href: string;
  tone?: ButtonTone;
  size?: "md" | "lg";
  children: React.ReactNode;
}) {
  const sizing = size === "lg" ? "h-12 px-6 text-[15px]" : "h-10 px-4 text-sm";
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors duration-150 ${sizing} ${TONES[tone]}`}
    >
      {children}
    </Link>
  );
}
