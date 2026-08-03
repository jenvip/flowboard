"use client";

import { useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { cn } from "@/lib/utils";
import { STATUS_LABELS, STATUS_ORDER, type TaskStatus } from "@/lib/types";

const STATUS_DOT: Record<TaskStatus, string> = {
  todo: "bg-text-tertiary",
  in_progress: "bg-sky",
  in_review: "bg-warning",
  done: "bg-success",
};

export function StatusSelect({
  value,
  onChange,
}: {
  value: TaskStatus;
  onChange: (v: TaskStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false), open);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-text-primary hover:bg-surface-hover"
      >
        <span className={cn("h-2 w-2 rounded-full", STATUS_DOT[value])} />
        {STATUS_LABELS[value]}
        <ChevronDown className="h-3.5 w-3.5 text-text-tertiary" />
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-44 rounded-xl border border-border bg-surface p-1.5 shadow-lg">
          {STATUS_ORDER.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                onChange(s);
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-surface-hover"
            >
              <span className={cn("h-2 w-2 rounded-full", STATUS_DOT[s])} />
              <span className="flex-1 text-text-primary">
                {STATUS_LABELS[s]}
              </span>
              {value === s && <Check className="h-3.5 w-3.5 text-accent" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
