export type TodoItemType = "canvas" | "manual";

export interface TodoItem {
  id: string;
  type: TodoItemType;
  title: string;
  courseName: string | null;
  dueAt: string | null;
  htmlUrl: string | null;
  completed: boolean;
  isOverdue: boolean;
  dateKey?: string;
}

export interface UserSettings {
  user_id: string;
  ical_feed_url_encrypted: string | null;
  timezone: string;
  current_streak: number;
  longest_streak: number;
  last_synced_at: string | null;
}

export interface DailyRecord {
  id: string;
  record_date: string;
  total_items: number;
  completed_items: number;
  streak_maintained: boolean;
}
