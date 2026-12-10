import { ArrowRight } from "lucide-react";
import React from "react";
import { ActionLink } from "./primitives";

export const ClosingSection: React.FC = () => {
  return (
    <section className="px-3 sm:px-4 pb-3 sm:pb-4 bg-background">
      <div className="mx-auto max-w-[1440px] rounded-[28px] bg-ink px-6 py-20 text-center text-paper sm:px-10 lg:py-28">
        <h2 className="mx-auto max-w-3xl font-display text-4xl leading-[1.06] sm:text-5xl lg:text-[64px]">
          Your next episode starts with a link.
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-paper/70">
          Set up a room in under a minute. Your guests only need a browser.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <ActionLink href="/video-meet" tone="paper" size="lg">
            Start recording
            <ArrowRight className="size-4" />
          </ActionLink>
          <ActionLink href="/dashboard" tone="ghost-dark" size="lg">
            Open your workspace
          </ActionLink>
        </div>
      </div>
    </section>
  );
};
