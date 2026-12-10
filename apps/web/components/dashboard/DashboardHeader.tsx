import { Plus } from "lucide-react";
import React from "react";

interface DashboardHeaderProps {
  userName?: string;
  workspaceName?: string;
  projectCount: number;
  mediaHours?: number;
  onNewProject: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  userName = "",
  workspaceName = "AAKAAR_WORKSPACE_PROD",
  projectCount,
  mediaHours = 3.4,
  onNewProject,
}) => {
  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-border">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[10px] uppercase font-label tracking-widest text-primary-ink">
            {workspaceName}
          </span>
          <span className="text-[10px] font-label text-muted">OPFS BUFFER ACTIVE</span>
        </div>
        <h1 className="text-4xl sm:text-5xl leading-none font-display text-foreground">
          Episodes & Media Stems
        </h1>
        <p className="text-xs font-label text-muted">
          {projectCount} isolated session{projectCount === 1 ? "" : "s"} ·{" "}
          {mediaHours} hrs lossless 48kHz audio stored locally
        </p>
      </div>

      <button
        type="button"
        onClick={onNewProject}
        className="h-12 px-6 inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground text-base transition-colors hover:bg-primary-hover cursor-pointer self-start sm:self-auto"
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
        <span>New Project</span>
      </button>
    </header>
  );
};
