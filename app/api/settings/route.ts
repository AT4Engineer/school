import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { encrypt } from "@/lib/crypto";
import { getSettings, updateSettings } from "@/lib/data/repository";

export async function GET() {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getSettings(user.id);

  return NextResponse.json({
    hasIcalUrl: !!data?.ical_feed_url_encrypted,
    timezone: data?.timezone ?? "America/New_York",
    lastSyncedAt: data?.last_synced_at,
    currentStreak: data?.current_streak ?? 0,
    longestStreak: data?.longest_streak ?? 0,
  });
}

export async function PUT(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { icalFeedUrl, timezone } = body as {
    icalFeedUrl?: string;
    timezone?: string;
  };

  const updates: { ical_feed_url_encrypted?: string | null; timezone?: string } = {};

  if (timezone) {
    updates.timezone = timezone;
  }

  if (icalFeedUrl !== undefined) {
    if (icalFeedUrl.trim()) {
      if (!icalFeedUrl.includes(".ics") && !icalFeedUrl.includes("instructure.com/feeds")) {
        return NextResponse.json(
          { error: "That doesn't look like a valid Canvas iCal feed URL" },
          { status: 400 }
        );
      }
      updates.ical_feed_url_encrypted = encrypt(icalFeedUrl.trim());
    } else {
      updates.ical_feed_url_encrypted = null;
    }
  }

  await updateSettings(user.id, updates);

  return NextResponse.json({ ok: true });
}
