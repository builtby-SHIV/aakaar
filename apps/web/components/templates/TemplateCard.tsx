import { ArrowRight } from "lucide-react";
import Link from "next/link";
import React from "react";
import { Template } from "./types";

interface TemplateCardProps {
  template: Template;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({ template }) => {
  const Icon = template.icon;

  return (
    <div className="p-8 rounded-xl border border-border bg-surface hover:border-primary transition-all space-y-4 flex flex-col justify-between group">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-lg bg-background border border-border flex items-center justify-center text-primary-ink">
            <Icon className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-label uppercase tracking-wider px-2 py-0.5 rounded bg-background text-muted">
            {template.resolution}
          </span>
        </div>

        <h3 className="text-lg font-medium text-foreground tracking-tight">
          {template.title}
        </h3>
        <div className="text-xs font-label text-muted">{template.ratio}</div>
        <p className="text-xs text-muted leading-relaxed">
          {template.desc}
        </p>
      </div>

      <div className="pt-4 border-t border-border flex items-center justify-between">
        <span className="text-xs text-muted">Default Preset</span>
        <Link
          href={`/editor/${template.id}`}
          className="text-xs font-medium text-foreground group-hover:text-primary-ink flex items-center gap-1.5 transition-colors"
        >
          <span>Open in Editor</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
