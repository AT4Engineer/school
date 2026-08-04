import { createServiceClient } from "@/lib/supabase/service";
import { isLocalMode } from "@/lib/config";
import { decrypt } from "@/lib/crypto";
import { fetchAndParseIcal } from "@/lib/ical";
import {
  getEncryptedFeedUrl,
  upsertCanvasItem,
  getActiveCanvasItemIds,
  archiveCanvasItem,
  updateLastSynced,
  getAllUserIdsWithFeed,
} from "@/lib/data/repository";

export async function syncUserCalendar(userId: string): Promise<{ synced: number; error?: string }> {
  const encrypted = await getEncryptedFeedUrl(userId);

  if (!encrypted) {
    return { synced: 0, error: "No iCal feed URL configured" };
  }

  let feedUrl: string;
  try {
    feedUrl = decrypt(encrypted);
  } catch {
    return { synced: 0, error: "Failed to decrypt feed URL" };
  }

  let items;
  try {
    items = await fetchAndParseIcal(feedUrl);
  } catch {
    return { synced: 0, error: "Failed to fetch iCal feed" };
  }

  const now = new Date().toISOString();
  const seenUids = new Set<string>();

  for (const item of items) {
    seenUids.add(item.icalUid);
    await upsertCanvasItem(userId, {
      ical_uid: item.icalUid,
      title: item.title,
      course_name: item.courseName,
      due_at: item.dueAt?.toISOString() ?? null,
      starts_at: item.startsAt?.toISOString() ?? null,
      html_url: item.htmlUrl,
      synced_at: now,
    });
  }

  const existing = await getActiveCanvasItemIds(userId);

  for (const row of existing) {
    if (!seenUids.has(row.ical_uid)) {
      await archiveCanvasItem(row.id, now);
    }
  }

  await updateLastSynced(userId);

  return { synced: items.length };
}

export async function syncAllUsers(): Promise<void> {
  if (isLocalMode()) {
    const userIds = await getAllUserIdsWithFeed();
    for (const userId of userIds) {
      await syncUserCalendar(userId);
    }
    return;
  }

  const supabase = createServiceClient();
  const { data: users } = await supabase
    .from("user_settings")
    .select("user_id")
    .not("ical_feed_url_encrypted", "is", null);

  for (const user of users ?? []) {
    await syncUserCalendar(user.user_id);
  }
}
