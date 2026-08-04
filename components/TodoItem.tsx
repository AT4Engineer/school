"use client";

import { formatDueTime } from "@/lib/dates";
import type { TodoItem } from "@/lib/types";

interface TodoItemRowProps {
  item: TodoItem;
  timezone: string;
  onToggle: (id: string, type: "canvas" | "manual", completed: boolean) => void;
}

export function TodoItemRow({ item, timezone, onToggle }: TodoItemRowProps) {
  const dueLabel = formatDueTime(item.dueAt ? new Date(item.dueAt) : null, timezone);
  const labelId = `todo-${item.id}`;

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 transition-colors ${
        item.completed
          ? "border-surface-border bg-surface-raised/50 opacity-60"
          : item.isOverdue
            ? "border-red-900/60 bg-red-950/20"
            : "border-surface-border bg-surface-raised hover:border-accent/40"
      }`}
    >
      <input
        id={labelId}
        type="checkbox"
        checked={item.completed}
        onChange={(e) => onToggle(item.id, item.type, e.target.checked)}
        className="mt-1 h-4 w-4 rounded accent-accent shrink-0 cursor-pointer"
        aria-label={`Mark "${item.title}" complete`}
      />
      <label htmlFor={labelId} className="flex-1 min-w-0 cursor-pointer">
        <p
          className={`text-sm font-medium leading-snug ${
            item.completed ? "line-through text-gray-500" : "text-white"
          }`}
        >
          {item.title}
        </p>
        <div className="flex flex-wrap items-center gap-2 mt-1">
          {item.courseName && (
            <span className="text-xs text-gray-400">{item.courseName}</span>
          )}
          {dueLabel && (
            <span className="text-xs text-gray-500">{dueLabel}</span>
          )}
          {item.type === "manual" && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-surface-border text-gray-400">
              Manual
            </span>
          )}
          {item.isOverdue && !item.completed && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-red-900/40 text-red-400">
              Overdue
            </span>
          )}
        </div>
      </label>
      {item.htmlUrl && (
        <a
          href={item.htmlUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-accent hover:text-accent-muted shrink-0 mt-0.5"
        >
          Open
        </a>
      )}
    </div>
  );
}
