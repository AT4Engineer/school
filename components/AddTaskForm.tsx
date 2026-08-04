"use client";

import { useState } from "react";

interface AddTaskFormProps {
  onAdded: () => void;
}

export function AddTaskForm({ onAdded }: AddTaskFormProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [courseName, setCourseName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setError("");

    const res = await fetch("/api/manual", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, courseName: courseName || undefined }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Failed to add task");
      return;
    }

    setTitle("");
    setCourseName("");
    setOpen(false);
    onAdded();
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-xl border border-dashed border-surface-border py-3 text-sm text-gray-400 hover:border-accent/50 hover:text-accent transition-colors"
      >
        + Add task
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-surface-border bg-surface-raised p-4 space-y-3"
    >
      <p className="text-sm font-medium text-white">Add from Modules</p>
      <input
        type="text"
        placeholder="Task title (e.g. Read Ch. 5)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full rounded-lg bg-surface border border-surface-border px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
        autoFocus
      />
      <input
        type="text"
        placeholder="Course name (optional)"
        value={courseName}
        onChange={(e) => setCourseName(e.target.value)}
        className="w-full rounded-lg bg-surface border border-surface-border px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading || !title.trim()}
          className="flex-1 rounded-lg bg-accent py-2 text-sm font-medium text-white hover:bg-accent-muted disabled:opacity-50 transition-colors"
        >
          {loading ? "Adding…" : "Add"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-surface-border px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
