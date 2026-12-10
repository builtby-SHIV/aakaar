import React from "react";
import { Eyebrow } from "./primitives";

const STEPS = [
  {
    title: "Invite",
    body: "Share a room link. Guests join from their browser after a quick camera and mic check.",
  },
  {
    title: "Record",
    body: "Press record once. Every participant is captured on their own track and uploaded in the background.",
  },
  {
    title: "Edit and export",
    body: "Trim, reframe and caption in the built-in editor, then export for YouTube, Shorts or your podcast feed.",
  },
];

export const WorkflowSection: React.FC = () => {
  return (
    <section id="workflow" className="border-t border-border bg-background py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl space-y-5">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="font-display text-4xl leading-[1.06] sm:text-5xl lg:text-[56px]">
            From invite to finished episode in one place.
          </h2>
        </div>

        <ol className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-10 bg-surface p-7 sm:p-8">
              <span className="font-label text-xs text-muted">0{i + 1}</span>
              <div className="space-y-2">
                <h3 className="text-xl font-medium tracking-[-0.02em]">{step.title}</h3>
                <p className="text-[15px] leading-relaxed text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
