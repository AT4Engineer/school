import { formatInTimeZone } from "date-fns-tz";
import { getYesterdayStr } from "@/lib/dates";
import {
  getSettings,
  getCanvasItemsForStreak,
  getManualTasksForStreak,
  getCanvasCompletions,
  getManualCompletions,
  upsertDailyRecord,
  updateStreak,
  getAllUserIds,
} from "@/lib/data/repository";

interface StreakResult {
  currentStreak: number;
  longestStreak: number;
  streakMaintained: boolean;
}

export async function evaluateEndOfDay(userId: string): Promise<StreakResult> {
  const settings = await getSettings(userId);

  if (!settings) {
    return { currentStreak: 0, longestStreak: 0, streakMaintained: false };
  }

  const timezone = settings.timezone ?? "America/New_York";
  const yesterdayStr = getYesterdayStr(timezone);

  const canvasItems = await getCanvasItemsForStreak(userId);
  const manualTasks = await getManualTasksForStreak(userId);
  const canvasCompletions = await getCanvasCompletions(userId);
  const manualCompletions = await getManualCompletions(userId);

  const completedCanvas = new Set(canvasCompletions.map((c) => c.canvas_item_id));
  const completedManual = new Set(manualCompletions.map((c) => c.manual_task_id));

  function isDueYesterday(date: string | null): boolean {
    if (!date) return false;
    const itemDateStr = formatInTimeZone(new Date(date), timezone, "yyyy-MM-dd");
    return itemDateStr === yesterdayStr;
  }

  const yesterdayCanvas = canvasItems.filter((item) => {
    return isDueYesterday(item.due_at) || isDueYesterday(item.starts_at);
  });

  const yesterdayManual = manualTasks.filter((item) => isDueYesterday(item.due_at));

  const totalItems = yesterdayCanvas.length + yesterdayManual.length;
  const completedItems =
    yesterdayCanvas.filter((i) => completedCanvas.has(i.id)).length +
    yesterdayManual.filter((i) => completedManual.has(i.id)).length;

  const streakMaintained = totalItems === 0 || completedItems === totalItems;

  let currentStreak = settings.current_streak ?? 0;
  let longestStreak = settings.longest_streak ?? 0;

  if (streakMaintained && totalItems > 0) {
    currentStreak += 1;
    if (currentStreak > longestStreak) longestStreak = currentStreak;
  } else if (totalItems > 0) {
    currentStreak = 0;
  }

  await upsertDailyRecord(userId, {
    record_date: yesterdayStr,
    total_items: totalItems,
    completed_items: completedItems,
    streak_maintained: streakMaintained,
  });

  await updateStreak(userId, currentStreak, longestStreak);

  return { currentStreak, longestStreak, streakMaintained };
}

export async function evaluateAllUsersEndOfDay(): Promise<void> {
  const userIds = await getAllUserIds();
  for (const userId of userIds) {
    await evaluateEndOfDay(userId);
  }
}
