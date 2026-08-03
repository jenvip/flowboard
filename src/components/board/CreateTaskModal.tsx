"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { PrioritySelect } from "./PrioritySelect";
import { useBoard } from "@/context/BoardContext";
import { STATUS_LABELS, type TaskPriority } from "@/lib/types";

export function CreateTaskModal() {
  const { createModalOpen, createModalStatus, closeCreateModal, createTask } =
    useBoard();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("normal");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function reset() {
    setTitle("");
    setDescription("");
    setPriority("normal");
    setDueDate("");
  }

  function handleClose() {
    reset();
    closeCreateModal();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    await createTask({
      title: title.trim(),
      description: description.trim() || null,
      priority,
      due_date: dueDate || null,
      status: createModalStatus,
    });
    setSubmitting(false);
    reset();
    closeCreateModal();
  }

  return (
    <Modal
      open={createModalOpen}
      onClose={handleClose}
      title={`New task · ${STATUS_LABELS[createModalStatus]}`}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            Title
          </label>
          <Input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Design the onboarding flow"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-secondary">
            Description
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add more detail (optional)"
            rows={3}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Priority
            </label>
            <PrioritySelect value={priority} onChange={setPriority} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Due date
            </label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-1 flex justify-end gap-2 border-t border-border-subtle pt-4">
          <Button type="button" variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={submitting}
            disabled={!title.trim()}
          >
            Create task
          </Button>
        </div>
      </form>
    </Modal>
  );
}
