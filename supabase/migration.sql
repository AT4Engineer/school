-- Canvas Daily Todo App — Supabase migration
-- Run this in the Supabase SQL Editor

-- User settings (iCal feed URL stored encrypted at app layer)
CREATE TABLE user_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  ical_feed_url_encrypted TEXT,
  timezone TEXT NOT NULL DEFAULT 'America/New_York',
  current_streak INT NOT NULL DEFAULT 0,
  longest_streak INT NOT NULL DEFAULT 0,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Canvas items synced from iCal feed
CREATE TABLE canvas_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ical_uid TEXT NOT NULL,
  title TEXT NOT NULL,
  course_name TEXT,
  due_at TIMESTAMPTZ,
  starts_at TIMESTAMPTZ,
  html_url TEXT,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  archived_at TIMESTAMPTZ,
  UNIQUE (user_id, ical_uid)
);

CREATE INDEX idx_canvas_items_user_due ON canvas_items(user_id, due_at) WHERE archived_at IS NULL;

-- Completions for canvas items
CREATE TABLE completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  canvas_item_id UUID NOT NULL REFERENCES canvas_items(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, canvas_item_id)
);

-- Manual tasks (Module page items)
CREATE TABLE manual_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  course_name TEXT,
  due_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  archived_at TIMESTAMPTZ
);

CREATE INDEX idx_manual_tasks_user_due ON manual_tasks(user_id, due_at) WHERE archived_at IS NULL;

-- Completions for manual tasks
CREATE TABLE manual_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  manual_task_id UUID NOT NULL REFERENCES manual_tasks(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, manual_task_id)
);

-- Daily streak records
CREATE TABLE daily_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  record_date DATE NOT NULL,
  total_items INT NOT NULL DEFAULT 0,
  completed_items INT NOT NULL DEFAULT 0,
  streak_maintained BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, record_date)
);

-- Row Level Security
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE canvas_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE manual_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE manual_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own settings" ON user_settings
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users manage own canvas items" ON canvas_items
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users manage own completions" ON completions
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users manage own manual tasks" ON manual_tasks
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users manage own manual completions" ON manual_completions
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users manage own daily records" ON daily_records
  FOR ALL USING (auth.uid() = user_id);

-- Auto-create user_settings on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_settings (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
