"use client";

interface StreakBadgeProps {
  streak: number;
}

export function StreakBadge({ streak }: StreakBadgeProps) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-surface-raised border border-surface-border px-4 py-3">
      <span className="text-2xl" aria-hidden>
        🔥
      </span>
      <div>
        <p className="text-2xl font-bold text-white leading-none">{streak}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          day{streak !== 1 ? "s" : ""} streak
        </p>
      </div>
    </div>
  );
}
