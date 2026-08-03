"use client";

import { useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Column } from "./Column";
import { TaskCardView } from "./TaskCard";
import { useBoard } from "@/context/BoardContext";
import { STATUS_ORDER, type Task, type TaskStatus } from "@/lib/types";

export function Board() {
  const { filteredTasks, tasks, moveTask, reorderLocal } = useBoard();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const dragStartStatus = useRef<TaskStatus | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) {
      dragStartStatus.current = task.status;
      setActiveTask(task);
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const overId = String(over.id);
    let overStatus: TaskStatus;
    let overTaskId: string | null;

    if (overId.startsWith("col-")) {
      overStatus = overId.replace("col-", "") as TaskStatus;
      overTaskId = null;
    } else {
      const overTask = tasks.find((t) => t.id === overId);
      if (!overTask) return;
      overStatus = overTask.status;
      overTaskId = overTask.id;
    }

    reorderLocal(String(active.id), overStatus, overTaskId);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const sourceStatus = dragStartStatus.current;
    dragStartStatus.current = null;
    setActiveTask(null);
    if (!over) return;

    const activeId = String(active.id);
    const current = tasks.find((t) => t.id === activeId);
    if (!current) return;

    const destStatus = current.status;
    const destIds = tasks
      .filter((t) => t.status === destStatus)
      .map((t) => t.id);

    if (sourceStatus && sourceStatus !== destStatus) {
      const sourceIds = tasks
        .filter((t) => t.status === sourceStatus)
        .map((t) => t.id);
      moveTask(activeId, destStatus, destIds, sourceIds);
    } else {
      moveTask(activeId, destStatus, destIds);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        dragStartStatus.current = null;
        setActiveTask(null);
      }}
    >
      <div className="flex h-full gap-4 overflow-x-auto px-4 pb-4 sm:px-6">
        {STATUS_ORDER.map((status) => (
          <Column
            key={status}
            status={status}
            tasks={filteredTasks.filter((t) => t.status === status)}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask && (
          <TaskCardView task={activeTask} className="shadow-lg" />
        )}
      </DragOverlay>
    </DndContext>
  );
}
