import { randomUUID } from "crypto";
import { isLocalMode } from "@/lib/config";
import { getLocalDb } from "@/lib/local/db";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

export interface UserSettings {
  user_id: string;
  ical_feed_url_encrypted: string | null;
  timezone: string;
  current_streak: number;
  longest_streak: number;
  last_synced_at: string | null;
}

function getServerClient() {
  return isLocalMode() ? null : createServiceClient();
}

export async function getSettings(userId: string): Promise<UserSettings | null> {
  if (isLocalMode()) {
    const db = getLocalDb();
    return (
      (db.prepare("SELECT * FROM user_settings WHERE user_id = ?").get(userId) as UserSettings | undefined) ??
      null
    );
  }
  const supabase = await createClient();
  const { data } = await supabase.from("user_settings").select("*").eq("user_id", userId).single();
  return data;
}

export async function updateSettings(
  userId: string,
  updates: Partial<Pick<UserSettings, "ical_feed_url_encrypted" | "timezone">>
) {
  const now = new Date().toISOString();
  if (isLocalMode()) {
    const db = getLocalDb();
    const fields: string[] = ["updated_at = ?"];
    const values: unknown[] = [now];
    if (updates.timezone !== undefined) {
      fields.push("timezone = ?");
      values.push(updates.timezone);
    }
    if (updates.ical_feed_url_encrypted !== undefined) {
      fields.push("ical_feed_url_encrypted = ?");
      values.push(updates.ical_feed_url_encrypted);
    }
    values.push(userId);
    db.prepare(`UPDATE user_settings SET ${fields.join(", ")} WHERE user_id = ?`).run(...values);
    return;
  }
  const supabase = await createClient();
  await supabase.from("user_settings").update({ ...updates, updated_at: now }).eq("user_id", userId);
}

export async function updateStreak(
  userId: string,
  currentStreak: number,
  longestStreak: number
) {
  const now = new Date().toISOString();
  if (isLocalMode()) {
    getLocalDb()
      .prepare(
        "UPDATE user_settings SET current_streak = ?, longest_streak = ?, updated_at = ? WHERE user_id = ?"
      )
      .run(currentStreak, longestStreak, now, userId);
    return;
  }
  const supabase = getServerClient()!;
  await supabase
    .from("user_settings")
    .update({ current_streak: currentStreak, longest_streak: longestStreak, updated_at: now })
    .eq("user_id", userId);
}

export async function updateLastSynced(userId: string) {
  const now = new Date().toISOString();
  if (isLocalMode()) {
    getLocalDb()
      .prepare("UPDATE user_settings SET last_synced_at = ?, updated_at = ? WHERE user_id = ?")
      .run(now, now, userId);
    return;
  }
  const supabase = getServerClient()!;
  await supabase
    .from("user_settings")
    .update({ last_synced_at: now, updated_at: now })
    .eq("user_id", userId);
}

export async function getAllUserIdsWithFeed(): Promise<string[]> {
  if (isLocalMode()) {
    const rows = getLocalDb()
      .prepare(
        "SELECT user_id FROM user_settings WHERE ical_feed_url_encrypted IS NOT NULL AND ical_feed_url_encrypted != ''"
      )
      .all() as { user_id: string }[];
    return rows.map((r) => r.user_id);
  }
  const supabase = getServerClient()!;
  const { data } = await supabase
    .from("user_settings")
    .select("user_id")
    .not("ical_feed_url_encrypted", "is", null);
  return (data ?? []).map((r) => r.user_id);
}

export async function getAllUserIds(): Promise<string[]> {
  if (isLocalMode()) {
    const rows = getLocalDb().prepare("SELECT user_id FROM user_settings").all() as { user_id: string }[];
    return rows.map((r) => r.user_id);
  }
  const supabase = getServerClient()!;
  const { data } = await supabase.from("user_settings").select("user_id");
  return (data ?? []).map((r) => r.user_id);
}

export async function getEncryptedFeedUrl(userId: string): Promise<string | null> {
  const settings = await getSettings(userId);
  return settings?.ical_feed_url_encrypted ?? null;
}

export async function upsertCanvasItem(
  userId: string,
  item: {
    ical_uid: string;
    title: string;
    course_name: string | null;
    due_at: string | null;
    starts_at: string | null;
    html_url: string | null;
    synced_at: string;
  }
) {
  if (isLocalMode()) {
    const db = getLocalDb();
    const existing = db
      .prepare("SELECT id FROM canvas_items WHERE user_id = ? AND ical_uid = ?")
      .get(userId, item.ical_uid) as { id: string } | undefined;
    if (existing) {
      db.prepare(
        `UPDATE canvas_items SET title=?, course_name=?, due_at=?, starts_at=?, html_url=?, synced_at=?, archived_at=NULL
         WHERE id=?`
      ).run(item.title, item.course_name, item.due_at, item.starts_at, item.html_url, item.synced_at, existing.id);
    } else {
      db.prepare(
        `INSERT INTO canvas_items (id, user_id, ical_uid, title, course_name, due_at, starts_at, html_url, synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        randomUUID(),
        userId,
        item.ical_uid,
        item.title,
        item.course_name,
        item.due_at,
        item.starts_at,
        item.html_url,
        item.synced_at
      );
    }
    return;
  }
  const supabase = getServerClient()!;
  await supabase.from("canvas_items").upsert(
    { user_id: userId, ...item, archived_at: null },
    { onConflict: "user_id,ical_uid" }
  );
}

export async function archiveCanvasItem(id: string, archivedAt: string) {
  if (isLocalMode()) {
    getLocalDb().prepare("UPDATE canvas_items SET archived_at = ? WHERE id = ?").run(archivedAt, id);
    return;
  }
  const supabase = getServerClient()!;
  await supabase.from("canvas_items").update({ archived_at: archivedAt }).eq("id", id);
}

export async function getActiveCanvasItems(userId: string) {
  if (isLocalMode()) {
    return getLocalDb()
      .prepare(
        "SELECT id, ical_uid, title, course_name, due_at, starts_at, html_url FROM canvas_items WHERE user_id = ? AND archived_at IS NULL"
      )
      .all(userId) as {
      id: string;
      ical_uid: string;
      title: string;
      course_name: string | null;
      due_at: string | null;
      starts_at: string | null;
      html_url: string | null;
    }[];
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("canvas_items")
    .select("id, ical_uid, title, course_name, due_at, starts_at, html_url")
    .eq("user_id", userId)
    .is("archived_at", null);
  return data ?? [];
}

export async function getActiveCanvasItemIds(userId: string) {
  if (isLocalMode()) {
    return getLocalDb()
      .prepare("SELECT id, ical_uid FROM canvas_items WHERE user_id = ? AND archived_at IS NULL")
      .all(userId) as { id: string; ical_uid: string }[];
  }
  const supabase = getServerClient()!;
  const { data } = await supabase
    .from("canvas_items")
    .select("id, ical_uid")
    .eq("user_id", userId)
    .is("archived_at", null);
  return data ?? [];
}

export async function getCanvasItemsForStreak(userId: string) {
  if (isLocalMode()) {
    return getLocalDb()
      .prepare("SELECT id, due_at, starts_at FROM canvas_items WHERE user_id = ? AND archived_at IS NULL")
      .all(userId) as { id: string; due_at: string | null; starts_at: string | null }[];
  }
  const supabase = getServerClient()!;
  const { data } = await supabase
    .from("canvas_items")
    .select("id, due_at, starts_at")
    .eq("user_id", userId)
    .is("archived_at", null);
  return data ?? [];
}

export async function getManualTasksForStreak(userId: string) {
  if (isLocalMode()) {
    return getLocalDb()
      .prepare("SELECT id, due_at FROM manual_tasks WHERE user_id = ? AND archived_at IS NULL")
      .all(userId) as { id: string; due_at: string | null }[];
  }
  const supabase = getServerClient()!;
  const { data } = await supabase
    .from("manual_tasks")
    .select("id, due_at")
    .eq("user_id", userId)
    .is("archived_at", null);
  return data ?? [];
}

export async function getManualTasks(userId: string) {
  if (isLocalMode()) {
    return getLocalDb()
      .prepare(
        "SELECT id, title, course_name, due_at FROM manual_tasks WHERE user_id = ? AND archived_at IS NULL"
      )
      .all(userId) as { id: string; title: string; course_name: string | null; due_at: string | null }[];
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("manual_tasks")
    .select("id, title, course_name, due_at")
    .eq("user_id", userId)
    .is("archived_at", null);
  return data ?? [];
}

export async function createManualTask(
  userId: string,
  task: { title: string; course_name: string | null; due_at: string }
) {
  const id = randomUUID();
  if (isLocalMode()) {
    getLocalDb()
      .prepare(
        "INSERT INTO manual_tasks (id, user_id, title, course_name, due_at) VALUES (?, ?, ?, ?, ?)"
      )
      .run(id, userId, task.title, task.course_name, task.due_at);
    return { id, ...task };
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("manual_tasks")
    .insert({ user_id: userId, ...task })
    .select()
    .single();
  return data;
}

export async function getCanvasCompletions(userId: string) {
  if (isLocalMode()) {
    return getLocalDb()
      .prepare("SELECT canvas_item_id FROM completions WHERE user_id = ?")
      .all(userId) as { canvas_item_id: string }[];
  }
  const supabase = await createClient();
  const { data } = await supabase.from("completions").select("canvas_item_id").eq("user_id", userId);
  return data ?? [];
}

export async function getManualCompletions(userId: string) {
  if (isLocalMode()) {
    return getLocalDb()
      .prepare("SELECT manual_task_id FROM manual_completions WHERE user_id = ?")
      .all(userId) as { manual_task_id: string }[];
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("manual_completions")
    .select("manual_task_id")
    .eq("user_id", userId);
  return data ?? [];
}

export async function setCanvasCompletion(userId: string, canvasItemId: string, completed: boolean) {
  if (isLocalMode()) {
    const db = getLocalDb();
    if (completed) {
      db.prepare(
        "INSERT OR REPLACE INTO completions (id, user_id, canvas_item_id, completed_at) VALUES (?, ?, ?, ?)"
      ).run(randomUUID(), userId, canvasItemId, new Date().toISOString());
    } else {
      db.prepare("DELETE FROM completions WHERE user_id = ? AND canvas_item_id = ?").run(
        userId,
        canvasItemId
      );
    }
    return;
  }
  const supabase = await createClient();
  if (completed) {
    await supabase.from("completions").upsert(
      { user_id: userId, canvas_item_id: canvasItemId },
      { onConflict: "user_id,canvas_item_id" }
    );
  } else {
    await supabase
      .from("completions")
      .delete()
      .eq("user_id", userId)
      .eq("canvas_item_id", canvasItemId);
  }
}

export async function setManualCompletion(userId: string, manualTaskId: string, completed: boolean) {
  if (isLocalMode()) {
    const db = getLocalDb();
    if (completed) {
      db.prepare(
        "INSERT OR REPLACE INTO manual_completions (id, user_id, manual_task_id, completed_at) VALUES (?, ?, ?, ?)"
      ).run(randomUUID(), userId, manualTaskId, new Date().toISOString());
    } else {
      db.prepare("DELETE FROM manual_completions WHERE user_id = ? AND manual_task_id = ?").run(
        userId,
        manualTaskId
      );
    }
    return;
  }
  const supabase = await createClient();
  if (completed) {
    await supabase.from("manual_completions").upsert(
      { user_id: userId, manual_task_id: manualTaskId },
      { onConflict: "user_id,manual_task_id" }
    );
  } else {
    await supabase
      .from("manual_completions")
      .delete()
      .eq("user_id", userId)
      .eq("manual_task_id", manualTaskId);
  }
}

export async function upsertDailyRecord(
  userId: string,
  record: {
    record_date: string;
    total_items: number;
    completed_items: number;
    streak_maintained: boolean;
  }
) {
  if (isLocalMode()) {
    const db = getLocalDb();
    const existing = db
      .prepare("SELECT id FROM daily_records WHERE user_id = ? AND record_date = ?")
      .get(userId, record.record_date) as { id: string } | undefined;
    if (existing) {
      db.prepare(
        "UPDATE daily_records SET total_items=?, completed_items=?, streak_maintained=? WHERE id=?"
      ).run(record.total_items, record.completed_items, record.streak_maintained ? 1 : 0, existing.id);
    } else {
      db.prepare(
        "INSERT INTO daily_records (id, user_id, record_date, total_items, completed_items, streak_maintained) VALUES (?, ?, ?, ?, ?, ?)"
      ).run(
        randomUUID(),
        userId,
        record.record_date,
        record.total_items,
        record.completed_items,
        record.streak_maintained ? 1 : 0
      );
    }
    return;
  }
  const supabase = getServerClient()!;
  await supabase.from("daily_records").upsert(
    { user_id: userId, ...record },
    { onConflict: "user_id,record_date" }
  );
}

export async function getDailyRecords(userId: string, limit = 14) {
  if (isLocalMode()) {
    return getLocalDb()
      .prepare(
        "SELECT * FROM daily_records WHERE user_id = ? ORDER BY record_date DESC LIMIT ?"
      )
      .all(userId, limit)
      .map((r) => {
        const row = r as Record<string, unknown>;
        return { ...row, streak_maintained: Boolean(row.streak_maintained) };
      }) as {
      id: string;
      record_date: string;
      total_items: number;
      completed_items: number;
      streak_maintained: boolean;
    }[];
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("daily_records")
    .select("*")
    .eq("user_id", userId)
    .order("record_date", { ascending: false })
    .limit(limit);
  return data ?? [];
}
