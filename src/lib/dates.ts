import { differenceInCalendarDays, isBefore, isToday, startOfDay } from "date-fns";

export type DueUrgency = "overdue" | "due-soon" | "upcoming" | "none";

export function dueUrgency(dueDate: string | null, status: string): DueUrgency {
  if (!dueDate || status === "done") return "none";
  const today = startOfDay(new Date());
  const due = startOfDay(new Date(`${dueDate}T00:00:00`));
  const days = differenceInCalendarDays(due, today);
  if (isBefore(due, today) && !isToday(due)) return "overdue";
  if (days <= 2) return "due-soon";
  return "upcoming";
}

export function formatDueDate(dueDate: string) {
  const due = new Date(`${dueDate}T00:00:00`);
  return due.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}
