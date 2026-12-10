import React from "react";
import { ProjectStatus } from "./types";

interface ProjectStatusBadgeProps {
  status: ProjectStatus;
}

const STATUS_STYLES: Record<ProjectStatus, string> = {
  Published: "bg-success/10 text-success border border-success/25",
  Edited: "bg-violet/10 text-violet-ink border border-violet/25",
  Draft: "bg-surface-hover text-muted border border-border",
  Recording: "bg-rec/10 text-rec border border-rec/30",
};

export const ProjectStatusBadge: React.FC<ProjectStatusBadgeProps> = ({
  status,
}) => {
  const style = STATUS_STYLES[status] || "bg-surface-hover text-muted border border-border";

  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-label tracking-wider uppercase ${style}`}>
      {status}
    </span>
  );
};
