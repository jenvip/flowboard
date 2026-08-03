"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { PrioritySelect } from "./PrioritySelect";
import { StatusSelect } from "./StatusSelect";
import { useBoard } from "@/context/BoardContext";
import type { TaskPriority, TaskStatus } from "@/lib/types";

export function TaskEditModal() {
  const { tasks, selectedTaskId, closeTaskDetail, updateTask, deleteTask } =
    useBoard();
  const task = tasks.find((t) => t.id === selectedTaskId) ?? null;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description ?? "");
      setDueDate(task.due_date ?? "");
    }
  }, [task]);

  if (!task) return null;

  function saveTitle() {
    if (!task) return;
    if (title.trim() && title !== task.title) {
      updateTask(task.id, { title: title.trim() });
    } else {
      setTitle(task.title);
    }
  }

  function saveDescription() {
    if (!task) return;
    if (description !== (task.description ?? "")) {
      updateTask(task.id, { description });
    }
  }

  function saveDueDate(value: string) {
    if (!task) return;
    setDueDate(value);
    updateTask(task.id, { due_date: value || null });
  }

  async function handleDelete() {
    if (!task) return;
    if (!confirm("Delete this task? This cannot be undone.")) return;
    await deleteTask(task.id);
    closeTaskDetail();
  }

  return (
    <Modal open={Boolean(task)} onClose={closeTaskDetail} title="Edit task" width="lg">
      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            Title
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={saveTitle}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            Description
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={saveDescription}
            placeholder="Add a description (optional)"
            rows={4}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Status
            </label>
            <StatusSelect
              value={task.status}
              onChange={(status: TaskStatus) => updateTask(task.id, { status })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Priority
            </label>
            <PrioritySelect
              value={task.priority}
              onChange={(priority: TaskPriority) =>
                updateTask(task.id, { priority })
              }
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Due date
            </label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => saveDueDate(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-1 flex justify-between border-t border-border-subtle pt-4">
          <Button
            variant="ghost"
            onClick={handleDelete}
            className="text-danger hover:bg-danger-subtle hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete task
          </Button>
          <Button variant="primary" onClick={closeTaskDetail}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
