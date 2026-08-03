"use client";

import { KanbanSquare, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useBoard } from "@/context/BoardContext";

export function Header() {
  const { openCreateModal } = useBoard();

  return (
    <header className="border-b border-border-subtle px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
            <KanbanSquare className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="text-[15px] font-semibold leading-none text-text-primary">
              Flowboard
            </h1>
            <p className="mt-0.5 text-[11px] text-text-tertiary">
              Guest workspace · saved to your session
            </p>
          </div>
        </div>

        <Button variant="primary" size="sm" onClick={() => openCreateModal("todo")}>
          <Plus className="h-3.5 w-3.5" />
          New task
        </Button>
      </div>
    </header>
  );
}
