"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { CalendarClock } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useBoard } from "@/context/BoardContext";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { dueUrgency, formatDueDate } from "@/lib/dates";
import type { Task } from "@/lib/types";

const PRIORITY_TONE: Record<Task["priority"], "sky" | "warning" | "danger"> = {
  low: "sky",
  normal: "warning",
  high: "danger",
};

const PRIORITY_LABEL: Record<Task["priority"], string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
};

interface TaskCardViewProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onClick"> {
  task: Task;
  isDragging?: boolean;
  onClick?: () => void;
}

export const TaskCardView = forwardRef<HTMLDivElement, TaskCardViewProps>(
  function TaskCardView({ task, isDragging, onClick, className, ...rest }, ref) {
    const urgency = dueUrgency(task.due_date, task.status);

    return (
      <div
        ref={ref}
        onClick={onClick}
        className={cn(
          "cursor-pointer rounded-xl border border-border bg-surface p-3 shadow-sm hover:border-accent/40",
          isDragging && "opacity-50",
          className
        )}
        {...rest}
      >
        <p className="text-[13px] font-medium leading-snug text-text-primary">
          {task.title}
        </p>

        {task.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-tertiary">
            {task.description}
          </p>
        )}

        <div className="mt-3 flex items-center gap-1.5">
          <Badge tone={PRIORITY_TONE[task.priority]}>
            {PRIORITY_LABEL[task.priority]}
          </Badge>
          {task.due_date && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                urgency === "overdue" && "bg-danger-subtle text-danger",
                urgency === "due-soon" && "bg-warning-subtle text-warning",
                urgency === "upcoming" && "bg-surface-2 text-text-secondary",
                urgency === "none" && "bg-surface-2 text-text-tertiary"
              )}
            >
              <CalendarClock className="h-3 w-3" />
              {formatDueDate(task.due_date)}
            </span>
          )}
        </div>
      </div>
    );
  }
);

export function TaskCard({ task }: { task: Task }) {
  const { openTaskDetail } = useBoard();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { status: task.status } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <TaskCardView
      ref={setNodeRef}
      task={task}
      isDragging={isDragging}
      onClick={() => !isDragging && openTaskDetail(task.id)}
      style={style}
      {...attributes}
      {...listeners}
    />
  );
}
