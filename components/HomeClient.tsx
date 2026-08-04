"use client";

import { useState } from "react";
import { StreakBadge } from "@/components/StreakBadge";
import { ProgressBar } from "@/components/ProgressBar";
import { TodoItemRow } from "@/components/TodoItem";
import { AddTaskForm } from "@/components/AddTaskForm";
import { formatRelativeSync } from "@/lib/dates";
import type { TodoItem } from "@/lib/types";

interface HomeClientProps {
  initialTodos: TodoItem[];
  streak: number;
  lastSyncedAt: string | null;
  timezone: string;
  hasIcalUrl: boolean;
}

export function HomeClient({
  initialTodos,
  streak,
  lastSyncedAt,
  timezone,
  hasIcalUrl,
}: HomeClientProps) {
  const [todos, setTodos] = useState(initialTodos);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [lastSync, setLastSync] = useState(lastSyncedAt);

  const overdue = todos.filter((t) => t.isOverdue && !t.completed);
  const today = todos.filter((t) => !t.isOverdue);
  const completed = todos.filter((t) => t.completed).length;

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

  async function handleSync() {
    setSyncing(true);
    setSyncMsg("");
    const res = await fetch("/api/sync", { method: "POST" });
    setSyncing(false);

    if (res.ok) {
      setLastSync(new Date().toISOString());
      setSyncMsg("Synced!");
      window.location.reload();
    } else {
      const data = await res.json();
      setSyncMsg(data.error ?? "Sync failed");
    }
  }

  function handleAdded() {
    window.location.reload();
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Today</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Clear everything before midnight
          </p>
        </div>
        <StreakBadge streak={streak} />
      </div>

      <ProgressBar completed={completed} total={todos.length} />

      {!hasIcalUrl && (
        <div className="rounded-xl border border-yellow-900/50 bg-yellow-950/20 px-4 py-3 text-sm text-yellow-400">
          No Canvas feed connected.{" "}
          <a href="/settings" className="underline hover:text-yellow-300">
            Add your iCal URL
          </a>{" "}
          to auto-sync assignments.
        </div>
      )}

      {overdue.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-red-400">
            Overdue ({overdue.length})
          </h2>
          {overdue.map((item) => (
            <TodoItemRow
              key={item.id}
              item={item}
              timezone={timezone}
              onToggle={handleToggle}
            />
          ))}
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Today ({today.length})
        </h2>
        {today.length === 0 && overdue.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">
            Nothing on the list yet. Sync Canvas or add a task.
          </p>
        ) : (
          today.map((item) => (
            <TodoItemRow
              key={item.id}
              item={item}
              timezone={timezone}
              onToggle={handleToggle}
            />
          ))
        )}
      </section>

      <AddTaskForm onAdded={handleAdded} />

      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>Last synced: {formatRelativeSync(lastSync ? new Date(lastSync) : null)}</span>
        <button
          onClick={handleSync}
          disabled={syncing || !hasIcalUrl}
          className="text-accent hover:text-accent-muted disabled:opacity-40 transition-colors"
        >
          {syncing ? "Syncing…" : "↻ Refresh"}
        </button>
      </div>
      {syncMsg && <p className="text-xs text-gray-400">{syncMsg}</p>}
    </div>
  );
}
