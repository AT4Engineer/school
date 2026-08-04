import { formatInTimeZone, toZonedTime } from "date-fns-tz";
import { startOfDay, endOfDay, subDays, addDays } from "date-fns";

export function getTodayRange(timezone: string) {
  const now = new Date();
  const zonedNow = toZonedTime(now, timezone);
  const dayStart = startOfDay(zonedNow);
  const dayEnd = endOfDay(zonedNow);
  return { dayStart, dayEnd, todayStr: formatInTimeZone(now, timezone, "yyyy-MM-dd") };
}

export function getYesterdayStr(timezone: string): string {
  const now = new Date();
  const zonedNow = toZonedTime(now, timezone);
  const yesterday = subDays(zonedNow, 1);
  return formatInTimeZone(yesterday, timezone, "yyyy-MM-dd");
}

export function isSameDayInTimezone(date: Date | null, timezone: string): boolean {
  if (!date) return false;
  const { todayStr } = getTodayRange(timezone);
  const dateStr = formatInTimeZone(date, timezone, "yyyy-MM-dd");
  return dateStr === todayStr;
}

export function isBeforeTodayInTimezone(date: Date | null, timezone: string): boolean {
  if (!date) return false;
  const { todayStr } = getTodayRange(timezone);
  const dateStr = formatInTimeZone(date, timezone, "yyyy-MM-dd");
  return dateStr < todayStr;
}

export function getDateStrInTimezone(date: Date, timezone: string): string {
  return formatInTimeZone(date, timezone, "yyyy-MM-dd");
}

export function isWithinDaysAhead(
  date: Date | null,
  timezone: string,
  daysAhead: number
): boolean {
  if (!date) return false;
  const { todayStr } = getTodayRange(timezone);
  const dateStr = getDateStrInTimezone(date, timezone);
  const zonedNow = toZonedTime(new Date(), timezone);
  const maxStr = formatInTimeZone(addDays(zonedNow, daysAhead), timezone, "yyyy-MM-dd");
  return dateStr >= todayStr && dateStr <= maxStr;
}

export function formatDayLabel(dateStr: string, timezone: string): string {
  const { todayStr } = getTodayRange(timezone);
  const zonedNow = toZonedTime(new Date(), timezone);
  const tomorrowStr = formatInTimeZone(addDays(zonedNow, 1), timezone, "yyyy-MM-dd");

  if (dateStr === todayStr) return "Today";
  if (dateStr === tomorrowStr) return "Tomorrow";

  const date = new Date(dateStr + "T12:00:00");
  return formatInTimeZone(date, timezone, "EEEE, MMM d");
}

export function formatDueTime(date: Date | null, timezone: string): string {
  if (!date) return "";
  return formatInTimeZone(date, timezone, "h:mm a");
}

export function formatRelativeSync(date: Date | null): string {
  if (!date) return "Never synced";
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hr ago`;
  return `${Math.floor(diffHr / 24)} days ago`;
}

export const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Anchorage",
  "Pacific/Honolulu",
  "UTC",
];
