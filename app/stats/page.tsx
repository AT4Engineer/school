import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getUserSettings, getDailyRecords } from "@/lib/todos";

export default async function StatsPage() {
  const user = await getSessionUser();

  if (!user) redirect("/login");

  const settings = await getUserSettings(user.id);
  const records = await getDailyRecords(user.id, 14);

  const last7 = records.slice(0, 7);
  const completionRate =
    last7.length === 0
      ? 0
      : Math.round(
          (last7.filter((r) => r.streak_maintained).length / last7.length) * 100
        );

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-xl font-bold text-white">Stats</h1>
        <p className="text-sm text-gray-400 mt-0.5">Your accountability record</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-surface-border bg-surface-raised p-4 text-center">
          <p className="text-2xl font-bold text-accent">
            {settings?.current_streak ?? 0}
          </p>
          <p className="text-xs text-gray-400 mt-1">Current streak</p>
        </div>
        <div className="rounded-xl border border-surface-border bg-surface-raised p-4 text-center">
          <p className="text-2xl font-bold text-white">
            {settings?.longest_streak ?? 0}
          </p>
          <p className="text-xs text-gray-400 mt-1">Best streak</p>
        </div>
        <div className="rounded-xl border border-surface-border bg-surface-raised p-4 text-center">
          <p className="text-2xl font-bold text-white">{completionRate}%</p>
          <p className="text-xs text-gray-400 mt-1">7-day rate</p>
        </div>
      </div>

      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Last 14 days
        </h2>
        {records.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">
            No history yet. Clear your first day to start tracking.
          </p>
        ) : (
          <div className="space-y-2">
            {records.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between rounded-xl border border-surface-border bg-surface-raised px-4 py-3"
              >
                <div>
                  <p className="text-sm text-white">{record.record_date}</p>
                  <p className="text-xs text-gray-400">
                    {record.completed_items}/{record.total_items} cleared
                  </p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    record.streak_maintained
                      ? "bg-green-900/30 text-green-400"
                      : "bg-red-900/30 text-red-400"
                  }`}
                >
                  {record.streak_maintained ? "✓ Cleared" : "✗ Missed"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
