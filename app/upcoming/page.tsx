import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getUpcomingTodosForUser, getUserSettings, UPCOMING_DAYS } from "@/lib/todos";
import { UpcomingClient } from "@/components/UpcomingClient";

export default async function UpcomingPage() {
  const user = await getSessionUser();

  if (!user) redirect("/login");

  const settings = await getUserSettings(user.id);
  const timezone = settings?.timezone ?? "America/New_York";
  const todos = await getUpcomingTodosForUser(user.id, timezone);

  return (
    <UpcomingClient
      initialTodos={todos}
      timezone={timezone}
      daysAhead={UPCOMING_DAYS}
    />
  );
}
