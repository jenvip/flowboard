"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useBoard } from "@/context/BoardContext";
import { cn } from "@/lib/utils";
import type { TaskPriority } from "@/lib/types";

export function FilterBar() {
  const {
    searchQuery,
    setSearchQuery,
    priorityFilter,
    setPriorityFilter,
    hasActiveFilters,
    clearFilters,
  } = useBoard();

  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
      <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-tertiary" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tasks..."
          className="h-8 w-full rounded-lg border border-border bg-surface pl-8 pr-2.5 text-[13px] text-text-primary outline-none placeholder:text-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15"
        />
      </div>

      <select
        value={priorityFilter}
        onChange={(e) =>
          setPriorityFilter(e.target.value as TaskPriority | "all")
        }
        className="h-8 rounded-lg border border-border bg-surface px-2 text-[13px] text-text-primary outline-none focus:border-accent"
      >
        <option value="all">All priorities</option>
        <option value="low">Low priority</option>
        <option value="normal">Normal priority</option>
        <option value="high">High priority</option>
      </select>

      <button
        onClick={clearFilters}
        disabled={!hasActiveFilters}
        className={cn(
          "flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors",
          hasActiveFilters
            ? "text-accent hover:bg-accent-subtle"
            : "cursor-not-allowed text-text-tertiary/50"
        )}
      >
        {hasActiveFilters ? (
          <>
            <X className="h-3.5 w-3.5" />
            Clear
          </>
        ) : (
          <>
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </>
        )}
      </button>
    </div>
  );
}
