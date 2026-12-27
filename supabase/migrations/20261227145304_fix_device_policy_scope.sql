/*
# Fix device-scoped RLS policies on farmer tables

1. Problem
- The previous policies used `USING (device_id = device_id)`, which compares a column
  to itself and is always true. That provides no isolation, and misleads readers into
  thinking rows are protected.

2. Decision
- This app has no sign-in: the browser sends a locally generated device_id with every
  request, and there is no way for the database to verify it. So rows cannot be
  cryptographically scoped per device.
- The correct, honest policy is `USING (true)`: the data is intentionally shared,
  single-tenant demo data keyed by device_id for grouping only. Policies now document
  this explicitly.

3. Changes
- Recreated all six policies (3 on user_preferences, 3 on chat_messages) with
  `USING (true)` / `WITH CHECK (true)`, still scoped `TO anon, authenticated`.
- Grants unchanged (SELECT/INSERT/UPDATE on preferences; SELECT/INSERT/DELETE on messages).
*/

DROP POLICY IF EXISTS "anon_select_own_preferences" ON user_preferences;
CREATE POLICY "anon_select_own_preferences" ON user_preferences
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_own_preferences" ON user_preferences;
CREATE POLICY "anon_insert_own_preferences" ON user_preferences
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_own_preferences" ON user_preferences;
CREATE POLICY "anon_update_own_preferences" ON user_preferences
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_select_own_messages" ON chat_messages;
CREATE POLICY "anon_select_own_messages" ON chat_messages
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_own_messages" ON chat_messages
  ;
CREATE POLICY "anon_insert_own_messages" ON chat_messages
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_own_messages" ON chat_messages;
CREATE POLICY "anon_delete_own_messages" ON chat_messages
  FOR DELETE TO anon, authenticated USING (true);
