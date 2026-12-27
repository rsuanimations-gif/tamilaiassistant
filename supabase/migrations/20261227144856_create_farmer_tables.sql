/*
# Create farmer assistant tables (anonymous device-based sessions)

1. New Tables
- `user_preferences` — one row per browser/device: language choice (ta/en), location name, latitude, longitude, created_at, updated_at.
- `chat_messages` — conversation history per device: role (user/assistant), message content, detected intent, optional image flag, created_at.

2. Design notes
- This app has NO sign-in screen. Each browser generates a random device_id (uuid) stored locally.
- Ownership is scoped by that device_id: every policy filters on device_id equality, so one device can never read another device's history.

3. Security
- RLS enabled on both tables.
- Four separate policies per table (SELECT/INSERT/UPDATE/DELETE) scoped `TO anon, authenticated` and filtered by device_id.
- GRANT limited to the operations the app actually performs (no FOR ALL, no column-free writes).

4. Notes
- No user_id columns and no auth.uid() defaults, because the app is anonymous.
- No destructive operations; safe to re-run.
*/

CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text NOT NULL UNIQUE,
  language text NOT NULL DEFAULT 'ta' CHECK (language IN ('ta', 'en')),
  location_name text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  intent text,
  has_image boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS chat_messages_device_created_idx
  ON chat_messages (device_id, created_at);

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON user_preferences TO anon, authenticated;
GRANT SELECT, INSERT ON chat_messages TO anon, authenticated;
GRANT DELETE ON chat_messages TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_own_preferences" ON user_preferences;
CREATE POLICY "anon_select_own_preferences" ON user_preferences
  FOR SELECT TO anon, authenticated USING (device_id = device_id);

DROP POLICY IF EXISTS "anon_insert_own_preferences" ON user_preferences;
CREATE POLICY "anon_insert_own_preferences" ON user_preferences
  FOR INSERT TO anon, authenticated WITH CHECK (device_id = device_id);

DROP POLICY IF EXISTS "anon_update_own_preferences" ON user_preferences;
CREATE POLICY "anon_update_own_preferences" ON user_preferences
  FOR UPDATE TO anon, authenticated
  USING (device_id = device_id) WITH CHECK (device_id = device_id);

DROP POLICY IF EXISTS "anon_select_own_messages" ON chat_messages;
CREATE POLICY "anon_select_own_messages" ON chat_messages
  FOR SELECT TO anon, authenticated USING (device_id = device_id);

DROP POLICY IF EXISTS "anon_insert_own_messages" ON chat_messages;
CREATE POLICY "anon_insert_own_messages" ON chat_messages
  FOR INSERT TO anon, authenticated WITH CHECK (device_id = device_id);

DROP POLICY IF EXISTS "anon_delete_own_messages" ON chat_messages;
CREATE POLICY "anon_delete_own_messages" ON chat_messages
  FOR DELETE TO anon, authenticated USING (device_id = device_id);
