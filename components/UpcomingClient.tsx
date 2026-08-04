"use client";

import { useMemo, useState } from "react";
import { TodoItemRow } from "@/components/TodoItem";
import { formatDayLabel } from "@/lib/dates";
import type { TodoItem } from "@/lib/types";

interface UpcomingClientProps {
  initialTodos: TodoItem[];
  timezone: string;
  daysAhead: number;
}

export function UpcomingClient({
  initialTodos,
  timezone,
  daysAhead,
}: UpcomingClientProps) {
  const [todos, setTodos] = useState(initialTodos);

  const grouped = useMemo(() => {
    const map = new Map<string, TodoItem[]>();
    for (const item of todos) {
      const key = item.dateKey ?? "unknown";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [todos]);

  async function handleToggle(id: string, type: "canvas" | "manual", completed: boolean) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed } : t))
    );

    await fetch("/api/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, type, completed }),
    });
  }

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-xl font-bold text-white">Upcoming</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Next {daysAhead} days from Canvas & manual tasks
        </p>
      </div>

      {grouped.length === 0 ? (
        <p className="text-sm text-gray-500 py-8 text-center">
          Nothing scheduled in the next {daysAhead} days. Sync Canvas in Settings
          or check back later.
        </p>
      ) : (
        grouped.map(([dateKey, items]) => (
          <section key={dateKey} className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              {formatDayLabel(dateKey, timezone)} ({items.length})
            </h2>
            {items.map((item) => (
              <TodoItemRow
                key={item.id}
                item={item}
                timezone={timezone}
                onToggle={handleToggle}
              />
            ))}
          </section>
        ))
      )}
    </div>
  );
}
