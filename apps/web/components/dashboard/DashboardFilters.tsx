"use client";

import { Search } from "lucide-react";
import React from "react";
import { FILTER_OPTIONS } from "./constants";
import { FilterStatus } from "./types";

interface DashboardFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterStatus: FilterStatus;
  onFilterChange: (status: FilterStatus) => void;
}

export const DashboardFilters: React.FC<DashboardFiltersProps> = ({
  searchQuery,
  onSearchChange,
  filterStatus,
  onFilterChange,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      {/* Search Input */}
      <div className="relative w-full sm:w-80">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter by session ID, title, or guest..."
          className="w-full pl-9 pr-4 py-2 text-xs font-label bg-surface border border-border rounded-md outline-none focus:border-primary text-foreground transition-colors placeholder:text-muted/50"
        />
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1 self-start sm:self-auto border border-border bg-surface p-1 rounded-md text-xs font-label">
        {FILTER_OPTIONS.map(({ label, value }) => {
          const isActive = filterStatus === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onFilterChange(value)}
              className={`px-3 py-1 rounded capitalize transition-all cursor-pointer ${
                isActive
                  ? "bg-surface-hover text-primary-ink font-medium border border-border"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
