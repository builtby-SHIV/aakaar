import React from "react";
import { ProjectEmptyState } from "./ProjectEmptyState";
import { ProjectListItem } from "./ProjectListItem";
import { Project } from "./types";

interface ProjectListProps {
  projects: Project[];
}

export const ProjectList: React.FC<ProjectListProps> = ({ projects }) => {
  return (
    <div className="border border-border rounded-xl bg-surface divide-y divide-border overflow-hidden">
      {/* Table Header */}
      <div className="px-6 py-3 bg-surface-sunken flex items-center justify-between text-[11px] font-label text-muted uppercase tracking-wider">
        <span>SESSION / DOCUMENT</span>
        <div className="flex items-center gap-12">
          <span className="hidden md:inline">PEERS</span>
          <span className="hidden sm:inline">STATE</span>
          <span>ACTIONS</span>
        </div>
      </div>

      {/* Projects List or Empty State */}
      {projects.length === 0 ? (
        <ProjectEmptyState />
      ) : (
        projects.map((project) => (
          <ProjectListItem key={project.id} project={project} />
        ))
      )}
    </div>
  );
};
