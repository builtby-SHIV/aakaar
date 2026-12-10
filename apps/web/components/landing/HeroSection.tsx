import React from "react";
import { ArrowRight } from "lucide-react";
import { ActionLink, Eyebrow } from "./primitives";

export const HeroSection: React.FC = () => {
  return (
    <section className="relative bg-ink text-paper">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-20 pb-24 lg:pt-32 lg:pb-36">
        <div className="mx-auto flex max-w-4xl flex-col items-center space-y-7 text-center">
          <Eyebrow tone="dark">Remote podcast studio</Eyebrow>
          <h1 className="font-display text-[44px] leading-[1.04] sm:text-6xl lg:text-[80px]">
            Studio-quality podcasts, recorded in the browser.
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-paper/70">
            Invite your guests with a link. Aakaar records every voice and camera on its own track,
            then hands you an editor in the same tab.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <ActionLink href="/video-meet" tone="paper" size="lg">
              Start recording
              <ArrowRight className="size-4" />
            </ActionLink>
            <ActionLink href="#demo" tone="ghost-dark" size="lg">
              See the editor
            </ActionLink>
          </div>
          <p className="text-sm text-paper/50">No downloads for you or your guests.</p>
        </div>
      </div>
    </section>
  );
};
