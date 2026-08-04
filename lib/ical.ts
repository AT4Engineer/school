import ical from "node-ical";

export interface ParsedCalendarItem {
  icalUid: string;
  title: string;
  courseName: string | null;
  dueAt: Date | null;
  startsAt: Date | null;
  htmlUrl: string | null;
}

function extractCourseName(categories: unknown): string | null {
  if (!categories) return null;
  if (Array.isArray(categories)) {
    return categories.find((c) => typeof c === "string") ?? null;
  }
  if (typeof categories === "string") return categories;
  return null;
}

function extractUrl(event: Record<string, unknown>): string | null {
  const url = event.url ?? event.URL;
  if (typeof url === "string" && url.startsWith("http")) return url;
  const desc = event.description ?? event.DESCRIPTION;
  if (typeof desc === "string") {
    const match = desc.match(/https?:\/\/[^\s<>"]+/);
    if (match) return match[0];
  }
  return null;
}

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  return null;
}

export async function fetchAndParseIcal(feedUrl: string): Promise<ParsedCalendarItem[]> {
  const events = await ical.async.fromURL(feedUrl);
  const items: ParsedCalendarItem[] = [];

  for (const key of Object.keys(events)) {
    const event = events[key] as Record<string, unknown>;
    if (!event || event.type !== "VEVENT") continue;

    const uid = String(event.uid ?? event.UID ?? key);
    const title = String(event.summary ?? event.SUMMARY ?? "Untitled").trim();
    const startsAt = toDate(event.start ?? event.dtstart);
    const dueAt = toDate(event.end ?? event.dtend) ?? startsAt;
    const courseName = extractCourseName(event.categories ?? event.CATEGORIES);
    const htmlUrl = extractUrl(event);

    items.push({ icalUid: uid, title, courseName, dueAt, startsAt, htmlUrl });
  }

  return items;
}
