"use client";

import { AlertCircle, KanbanSquare, RotateCcw } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { FilterBar } from "@/components/layout/FilterBar";
import { Board } from "./Board";
import { CreateTaskModal } from "./CreateTaskModal";
import { TaskEditModal } from "./TaskEditModal";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useBoard } from "@/context/BoardContext";
import { STATUS_ORDER } from "@/lib/types";

export function BoardShell() {
  const { authLoading, authError, tasksLoading, tasksError, refetch } =
    useBoard();

  if (authLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="flex h-10 w-10 animate-pulse items-center justify-center rounded-xl bg-accent-subtle text-accent">
          <KanbanSquare className="h-5 w-5" />
        </div>
        <p className="text-sm text-text-secondary">
          Setting up your guest workspace...
        </p>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger-subtle text-danger">
          <AlertCircle className="h-5 w-5" />
        </div>
        <p className="max-w-sm text-sm font-medium text-text-primary">
          Couldn&apos;t start a guest session
        </p>
        <p className="max-w-sm text-xs leading-relaxed text-text-tertiary">
          {authError}
        </p>
        <Button size="sm" onClick={() => window.location.reload()}>
          <RotateCcw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Header />
      <FilterBar />

      {tasksError && (
        <div className="mx-4 mb-2 flex items-center justify-between gap-3 rounded-lg border border-danger/30 bg-danger-subtle px-3 py-2 text-xs text-danger sm:mx-6">
          <span className="flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {tasksError}
          </span>
          <button
            onClick={() => refetch()}
            className="font-medium underline underline-offset-2 hover:opacity-80"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        {tasksLoading ? (
          <div className="flex h-full gap-4 overflow-x-auto px-4 pb-4 sm:px-6">
            {STATUS_ORDER.map((s) => (
              <div key={s} className="w-[280px] shrink-0 sm:w-[300px]">
                <Skeleton className="mb-3 h-5 w-24" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-24 rounded-xl" />
                  <Skeleton className="h-24 rounded-xl" />
                  <Skeleton className="h-24 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Board />
        )}
      </div>

      <CreateTaskModal />
      <TaskEditModal />
    </div>
  );
}
