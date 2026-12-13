import { ArrowUpRight, Video } from "lucide-react";
import Link from "next/link";
import React from "react";
import { ProjectParticipantAvatars } from "./ProjectParticipantAvatars";
import { ProjectStatusBadge } from "./ProjectStatusBadge";
import { Project } from "./types";

interface ProjectListItemProps {
  project: Project;
}

export const ProjectListItem: React.FC<ProjectListItemProps> = ({ project }) => {
  return (
    <div className="px-4 sm:px-6 py-4 flex items-center justify-between gap-4 hover:bg-surface-hover transition-colors group">
      {/* Left: Title & Meta */}
      <div className="space-y-1 min-w-0 flex-1 max-w-md">
        <Link
          href={`/editor/${project.id}`}
          className="text-sm font-sans font-medium text-foreground group-hover:text-primary-ink transition-colors flex items-center gap-2 min-w-0"
        >
          <span className="truncate">{project.title}</span>
          <ArrowUpRight className="shrink-0 w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-primary-ink" />
        </Link>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted font-label">
          <span>EP.{project.episodeNumber}</span>
          <span>·</span>
          <span>{project.updatedAt}</span>
          <span>·</span>
          <span className="text-foreground">{project.duration}</span>
          {project.hasCaptions && (
            <>
              <span>·</span>
              <span className="text-warning bg-warning/10 border border-warning/25 px-1 rounded text-[10px]">
                CAPTIONS_SYNCED
              </span>
            </>
          )}
        </div>
      </div>

      {/* Right: Controls & Details */}
      <div className="flex items-center gap-3 sm:gap-6 shrink-0">
        {/* Participants */}
        <div className="hidden md:flex items-center gap-1 text-xs text-muted">
          <ProjectParticipantAvatars participants={project.participants} />
        </div>

        {/* Status Badge */}
        <div className="hidden sm:block">
          <ProjectStatusBadge status={project.status} />
        </div>

        {/* Direct Actions */}
        <div className="flex items-center gap-2">
          <Link
            href={`/projects/${project.id}`}
            className="px-3 py-1.5 text-xs font-label bg-surface border border-border hover:border-primary rounded-full text-foreground transition-all"
          >
            Recordings
          </Link>

          <Link
            href={`/editor/${project.id}`}
            className="hidden sm:inline-flex px-3 py-1.5 text-xs font-label bg-surface border border-border hover:border-primary rounded-full text-foreground transition-all"
          >
            Edit
          </Link>

          <Link
            href={`/video-meet/lobby?room=${project.id}`}
            title="Open Live Studio Room"
            className="p-1.5 rounded hover:bg-border text-muted hover:text-foreground transition-colors"
          >
            <Video className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
