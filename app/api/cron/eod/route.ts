import { NextResponse } from "next/server";
import { evaluateAllUsersEndOfDay } from "@/lib/streaks";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await evaluateAllUsersEndOfDay();
  return NextResponse.json({ ok: true });
}
