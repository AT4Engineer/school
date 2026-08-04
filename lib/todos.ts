import {
  isSameDayInTimezone,
  isBeforeTodayInTimezone,
  isWithinDaysAhead,
  getDateStrInTimezone,
} from "@/lib/dates";
import type { TodoItem } from "@/lib/types";
import {
  getSettings,
  getActiveCanvasItems,
  getManualTasks,
  getCanvasCompletions,
  getManualCompletions,
  getDailyRecords,
} from "@/lib/data/repository";

const UPCOMING_DAYS = 30;

async function getTodosInternal(
  userId: string,
  timezone: string,
  filter: (item: TodoItem, relevantDate?: Date | null) => boolean
) {
  const canvasItems = await getActiveCanvasItems(userId);
  const manualTasks = await getManualTasks(userId);
  const canvasCompletions = await getCanvasCompletions(userId);
  const manualCompletions = await getManualCompletions(userId);

  const completedCanvas = new Set(canvasCompletions.map((c) => c.canvas_item_id));
  const completedManual = new Set(manualCompletions.map((c) => c.manual_task_id));

  const todos: TodoItem[] = [];

  for (const item of canvasItems) {
    const due = item.due_at ? new Date(item.due_at) : null;
    const start = item.starts_at ? new Date(item.starts_at) : null;
    const relevantDate = due ?? start;
    const completed = completedCanvas.has(item.id);
    const isOverdue = !completed && isBeforeTodayInTimezone(relevantDate, timezone);
    const dateKey = relevantDate
      ? getDateStrInTimezone(relevantDate, timezone)
      : undefined;

    const todo: TodoItem = {
      id: item.id,
      type: "canvas",
      title: item.title,
      courseName: item.course_name,
      dueAt: relevantDate?.toISOString() ?? null,
      htmlUrl: item.html_url,
      completed,
      isOverdue,
      dateKey,
    };

    if (filter(todo, relevantDate)) todos.push(todo);
  }

  for (const item of manualTasks) {
    const due = item.due_at ? new Date(item.due_at) : null;
    const completed = completedManual.has(item.id);
    const isOverdue = !completed && isBeforeTodayInTimezone(due, timezone);
    const dateKey = due ? getDateStrInTimezone(due, timezone) : undefined;

    const todo: TodoItem = {
      id: item.id,
      type: "manual",
      title: item.title,
      courseName: item.course_name,
      dueAt: item.due_at,
      htmlUrl: null,
      completed,
      isOverdue,
      dateKey,
    };

    if (filter(todo, due)) todos.push(todo);
  }

  todos.sort((a, b) => {
    if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return (a.dueAt ?? "").localeCompare(b.dueAt ?? "");
  });

  return todos;
}

export async function getTodosForUser(userId: string, timezone: string) {
  return getTodosInternal(userId, timezone, (todo, relevantDate) => {
    const due = relevantDate ?? (todo.dueAt ? new Date(todo.dueAt) : null);
    const isToday = isSameDayInTimezone(due, timezone);
    return isToday || todo.isOverdue;
  });
}

export async function getUpcomingTodosForUser(userId: string, timezone: string) {
  return getTodosInternal(userId, timezone, (todo, relevantDate) => {
    const due = relevantDate ?? (todo.dueAt ? new Date(todo.dueAt) : null);
    if (todo.isOverdue) return false;
    return isWithinDaysAhead(due, timezone, UPCOMING_DAYS);
  });
}

export async function getUserSettings(userId: string) {
  return getSettings(userId);
}

export { getDailyRecords, UPCOMING_DAYS };
