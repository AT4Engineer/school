"use client";

import { useEffect, useState } from "react";
import { TIMEZONES } from "@/lib/dates";
import { isLocalMode } from "@/lib/config";

export default function SettingsPage() {
  const [icalUrl, setIcalUrl] = useState("");
  const [timezone, setTimezone] = useState("America/New_York");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [hasExistingUrl, setHasExistingUrl] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        setTimezone(data.timezone ?? "America/New_York");
        setHasExistingUrl(data.hasIcalUrl ?? false);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        icalFeedUrl: icalUrl || undefined,
        timezone,
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Failed to save");
      return;
    }

    setMessage("Settings saved!");
    if (icalUrl) {
      setHasExistingUrl(true);
      setIcalUrl("");
      await fetch("/api/sync", { method: "POST" });
      setMessage("Settings saved and calendar synced!");
    }
  }

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Connect Canvas and set your timezone
        </p>
      </div>

      {isLocalMode() && (
        <div className="rounded-xl border border-blue-900/50 bg-blue-950/20 px-4 py-3 text-sm text-blue-300 space-y-1">
          <p className="font-medium text-blue-200">Chromebook on same Wi‑Fi</p>
          <p>
            Open this on your Chromebook:{" "}
            <code className="text-blue-100">
              http://{typeof window !== "undefined" ? window.location.hostname : "YOUR-MAC-IP"}:3000
            </code>
          </p>
          <p className="text-xs text-blue-400/80">
            For school access, deploy to Vercel — see DEPLOY.md
          </p>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Canvas Calendar Feed URL
          </label>
          {hasExistingUrl && !icalUrl && (
            <p className="text-xs text-green-400 mb-2">
              ✓ Feed connected. Paste a new URL to replace it.
            </p>
          )}
          <input
            type="url"
            value={icalUrl}
            onChange={(e) => setIcalUrl(e.target.value)}
            placeholder="https://yourschool.instructure.com/feeds/calendars/user_....ics"
            className="w-full rounded-lg bg-surface-raised border border-surface-border px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
          />
          <p className="text-xs text-gray-500 mt-1.5">
            Canvas → Calendar → Calendar Feed → copy URL
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Timezone
          </label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full rounded-lg bg-surface-raised border border-surface-border px-4 py-3 text-sm text-white focus:outline-none focus:border-accent"
          >
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}
        {message && <p className="text-sm text-green-400">{message}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-accent py-3 text-sm font-semibold text-white hover:bg-accent-muted disabled:opacity-50 transition-colors"
        >
          {loading ? "Saving…" : "Save settings"}
        </button>
      </form>

      <div className="rounded-xl border border-surface-border bg-surface-raised p-4 space-y-2">
        <p className="text-sm font-medium text-white">Sign out</p>
        <form action="/auth/signout" method="POST">
          <button
            type="submit"
            className="text-sm text-gray-400 hover:text-red-400 transition-colors"
          >
            Sign out of this device
          </button>
        </form>
      </div>
    </div>
  );
}
