import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { syncUserCalendar, syncAllUsers } from "@/lib/sync";

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (authHeader === `Bearer ${cronSecret}`) {
    await syncAllUsers();
    return NextResponse.json({ ok: true, mode: "cron" });
  }

  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await syncUserCalendar(user.id);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, synced: result.synced });
}
