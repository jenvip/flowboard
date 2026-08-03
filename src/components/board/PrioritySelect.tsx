"use client";

import { cn } from "@/lib/utils";
import type { TaskPriority } from "@/lib/types";

const OPTIONS: { value: TaskPriority; label: string; dot: string }[] = [
  { value: "low", label: "Low", dot: "bg-sky" },
  { value: "normal", label: "Normal", dot: "bg-warning" },
  { value: "high", label: "High", dot: "bg-danger" },
];

export function PrioritySelect({
  value,
  onChange,
}: {
  value: TaskPriority;
  onChange: (v: TaskPriority) => void;
}) {
  return (
    <div className="flex gap-1 rounded-lg border border-border bg-surface-2 p-1">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
            value === opt.value
              ? "bg-surface text-text-primary shadow-sm"
              : "text-text-tertiary hover:text-text-secondary"
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", opt.dot)} />
          {opt.label}
        </button>
      ))}
    </div>
  );
}
