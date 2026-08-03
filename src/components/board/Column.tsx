"use client";

import { Plus } from "lucide-react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { TaskCard } from "./TaskCard";
import { useBoard } from "@/context/BoardContext";
import { cn } from "@/lib/utils";
import { STATUS_LABELS, type Task, type TaskStatus } from "@/lib/types";

const STATUS_DOT: Record<TaskStatus, string> = {
  todo: "bg-text-tertiary",
  in_progress: "bg-sky",
  in_review: "bg-warning",
  done: "bg-success",
};

export function Column({
  status,
  tasks,
}: {
  status: TaskStatus;
  tasks: Task[];
}) {
  const { openCreateModal } = useBoard();
  const { setNodeRef, isOver } = useDroppable({
    id: `col-${status}`,
    data: { status },
  });

  return (
    <div className="flex h-full w-[280px] shrink-0 flex-col sm:w-[300px]">
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full", STATUS_DOT[status])} />
          <h3 className="text-[13px] font-semibold text-text-primary">
            {STATUS_LABELS[status]}
          </h3>
          <span className="rounded-full bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-text-tertiary">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => openCreateModal(status)}
          className="rounded-md p-1 text-text-tertiary transition-colors hover:bg-surface-hover hover:text-text-primary"
          aria-label={`Add task to ${STATUS_LABELS[status]}`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto rounded-xl border border-transparent bg-surface-2/60 p-2 transition-colors",
          isOver && "border-accent/40 bg-accent-subtle/60"
        )}
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <button
            onClick={() => openCreateModal(status)}
            className="flex flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border py-6 text-center text-text-tertiary transition-colors hover:border-accent/40 hover:text-accent"
          >
            <Plus className="h-4 w-4" />
            <span className="text-xs font-medium">Add a task</span>
          </button>
        )}
      </div>
    </div>
  );
}
