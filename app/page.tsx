import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getTodosForUser, getUserSettings } from "@/lib/todos";
import { HomeClient } from "@/components/HomeClient";

export default async function HomePage() {
  const user = await getSessionUser();

  if (!user) redirect("/login");

  const settings = await getUserSettings(user.id);
  const timezone = settings?.timezone ?? "America/New_York";
  const todos = await getTodosForUser(user.id, timezone);

  return (
    <HomeClient
      initialTodos={todos}
      streak={settings?.current_streak ?? 0}
      lastSyncedAt={settings?.last_synced_at ?? null}
      timezone={timezone}
      hasIcalUrl={!!settings?.ical_feed_url_encrypted}
    />
  );
}
