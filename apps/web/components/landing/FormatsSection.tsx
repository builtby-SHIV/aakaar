import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import React from "react";
import { TEMPLATES } from "../templates/constants";
import { Eyebrow } from "./primitives";

export const FormatsSection: React.FC = () => {
  return (
    <section id="formats" className="border-t border-border bg-background py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>Templates</Eyebrow>
          <h2 className="font-display text-4xl leading-[1.06] sm:text-5xl lg:text-[56px]">
            One recording, every channel.
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-muted">
            Start from a layout built for where the episode is going. Your brand kit is applied
            automatically.
          </p>
          <Link
            href="/templates"
            className="inline-flex items-center gap-1.5 text-sm font-medium underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
          >
            Browse templates
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {TEMPLATES.map(({ id, title, ratio, resolution, desc, icon: Icon }) => (
            <li key={id} className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 py-7 sm:grid-cols-[auto_1fr_auto]">
              <span className="row-span-2 flex size-10 items-center justify-center rounded-xl border border-border bg-surface">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <p className="text-lg font-medium tracking-[-0.02em]">{title}</p>
              <p className="col-start-2 text-sm leading-relaxed text-muted sm:col-span-1">{desc}</p>
              <p className="col-start-2 font-label text-xs text-muted sm:col-start-3 sm:row-start-1 sm:text-right">
                {ratio} · {resolution}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
