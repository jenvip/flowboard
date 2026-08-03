"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/lib/supabase/client";
import { useGuestSession } from "@/hooks/useGuestSession";
import type { Task, TaskInput, TaskPatch, TaskPriority, TaskStatus } from "@/lib/types";

type PriorityFilter = "all" | TaskPriority;

interface BoardContextValue {
  userId: string | null;
  authLoading: boolean;
  authError: string | null;

  tasks: Task[];
  filteredTasks: Task[];
  tasksLoading: boolean;
  tasksError: string | null;
  refetch: () => Promise<void>;

  searchQuery: string;
  setSearchQuery: (v: string) => void;
  priorityFilter: PriorityFilter;
  setPriorityFilter: (v: PriorityFilter) => void;
  hasActiveFilters: boolean;
  clearFilters: () => void;

  createTask: (input: TaskInput) => Promise<void>;
  updateTask: (id: string, patch: TaskPatch) => Promise<void>;
  moveTask: (
    taskId: string,
    toStatus: TaskStatus,
    orderedIdsInDestination: string[],
    orderedIdsInSource?: string[]
  ) => Promise<void>;
  reorderLocal: (
    activeId: string,
    overStatus: TaskStatus,
    overTaskId: string | null
  ) => void;
  deleteTask: (id: string) => Promise<void>;

  selectedTaskId: string | null;
  openTaskDetail: (id: string) => void;
  closeTaskDetail: () => void;

  createModalOpen: boolean;
  createModalStatus: TaskStatus;
  openCreateModal: (status?: TaskStatus) => void;
  closeCreateModal: () => void;
}

const BoardContext = createContext<BoardContextValue | null>(null);

export function BoardProvider({ children }: { children: ReactNode }) {
  const { userId, loading: authLoading, error: authError } = useGuestSession();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createModalStatus, setCreateModalStatus] =
    useState<TaskStatus>("todo");

  const loadTasks = useCallback(async () => {
    if (!userId) return;
    setTasksLoading(true);
    setTasksError(null);
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", userId)
      .order("position", { ascending: true });

    if (error) {
      setTasksError(error.message);
    } else {
      setTasks(data ?? []);
    }
    setTasksLoading(false);
  }, [userId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const createTask = useCallback(
    async (input: TaskInput) => {
      if (!userId) return;
      const status = input.status ?? "todo";
      const columnTasks = tasks.filter((t) => t.status === status);
      const maxPosition = columnTasks.reduce(
        (max, t) => Math.max(max, t.position),
        -1
      );

      const { data, error } = await supabase
        .from("tasks")
        .insert({
          user_id: userId,
          title: input.title,
          description: input.description || null,
          priority: input.priority ?? "normal",
          due_date: input.due_date || null,
          status,
          position: maxPosition + 1,
        })
        .select()
        .single();

      if (error || !data) {
        setTasksError(error?.message ?? "Failed to create task.");
        return;
      }

      setTasks((prev) => [...prev, data]);
    },
    [tasks, userId]
  );

  const updateTask = useCallback(async (id: string, patch: TaskPatch) => {
    const dbPatch: Record<string, unknown> = {};
    if (patch.title !== undefined) dbPatch.title = patch.title;
    if (patch.description !== undefined)
      dbPatch.description = patch.description || null;
    if (patch.priority !== undefined) dbPatch.priority = patch.priority;
    if (patch.due_date !== undefined) dbPatch.due_date = patch.due_date || null;
    if (patch.status !== undefined) dbPatch.status = patch.status;

    if (Object.keys(dbPatch).length === 0) return;

    const { error } = await supabase.from("tasks").update(dbPatch).eq("id", id);
    if (error) {
      setTasksError(error.message);
      return;
    }

    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...dbPatch } : t))
    );
  }, []);

  const moveTask = useCallback(
    async (
      taskId: string,
      toStatus: TaskStatus,
      orderedIdsInDestination: string[],
      orderedIdsInSource?: string[]
    ) => {
      const positionUpdates = new Map<string, number>();
      orderedIdsInDestination.forEach((id, index) => {
        positionUpdates.set(id, index);
      });
      orderedIdsInSource?.forEach((id, index) => {
        if (!positionUpdates.has(id)) positionUpdates.set(id, index);
      });

      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === taskId) {
            return {
              ...t,
              status: toStatus,
              position: positionUpdates.get(t.id) ?? t.position,
            };
          }
          if (positionUpdates.has(t.id)) {
            return { ...t, position: positionUpdates.get(t.id)! };
          }
          return t;
        })
      );

      await Promise.all(
        Array.from(positionUpdates.entries()).map(([id, position]) =>
          supabase
            .from("tasks")
            .update(
              id === taskId ? { position, status: toStatus } : { position }
            )
            .eq("id", id)
        )
      );
    },
    []
  );

  const reorderLocal = useCallback(
    (activeId: string, overStatus: TaskStatus, overTaskId: string | null) => {
      setTasks((prev) => {
        const active = prev.find((t) => t.id === activeId);
        if (!active) return prev;
        if (active.status === overStatus && activeId === overTaskId) {
          return prev;
        }

        const rest = prev.filter((t) => t.id !== activeId);
        const updatedActive: Task = { ...active, status: overStatus };

        if (overTaskId === null) {
          let insertAt = rest.length;
          for (let i = rest.length - 1; i >= 0; i--) {
            if (rest[i].status === overStatus) {
              insertAt = i + 1;
              break;
            }
          }
          return [
            ...rest.slice(0, insertAt),
            updatedActive,
            ...rest.slice(insertAt),
          ];
        }

        const overIndex = rest.findIndex((t) => t.id === overTaskId);
        if (overIndex === -1) return [...rest, updatedActive];
        return [
          ...rest.slice(0, overIndex),
          updatedActive,
          ...rest.slice(overIndex),
        ];
      });
    },
    []
  );

  const deleteTask = useCallback(async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) setTasksError(error.message);
  }, []);

  const hasActiveFilters =
    searchQuery.trim() !== "" || priorityFilter !== "all";

  const clearFilters = useCallback(() => {
    setSearchQuery("");
    setPriorityFilter("all");
  }, []);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q)) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter)
        return false;
      return true;
    });
  }, [tasks, searchQuery, priorityFilter]);

  const openTaskDetail = useCallback((id: string) => setSelectedTaskId(id), []);
  const closeTaskDetail = useCallback(() => setSelectedTaskId(null), []);

  const openCreateModal = useCallback((status: TaskStatus = "todo") => {
    setCreateModalStatus(status);
    setCreateModalOpen(true);
  }, []);
  const closeCreateModal = useCallback(() => setCreateModalOpen(false), []);

  const value: BoardContextValue = {
    userId,
    authLoading,
    authError,

    tasks,
    filteredTasks,
    tasksLoading,
    tasksError,
    refetch: loadTasks,

    searchQuery,
    setSearchQuery,
    priorityFilter,
    setPriorityFilter,
    hasActiveFilters,
    clearFilters,

    createTask,
    updateTask,
    moveTask,
    reorderLocal,
    deleteTask,

    selectedTaskId,
    openTaskDetail,
    closeTaskDetail,

    createModalOpen,
    createModalStatus,
    openCreateModal,
    closeCreateModal,
  };

  return (
    <BoardContext.Provider value={value}>{children}</BoardContext.Provider>
  );
}

export function useBoard() {
  const ctx = useContext(BoardContext);
  if (!ctx) throw new Error("useBoard must be used within a BoardProvider");
  return ctx;
}
