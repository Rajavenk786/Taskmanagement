/*
# Create tasks table for Meet-to-Task (single-tenant, no sign-in)

1. Plain-English summary
This app has no login. Everyone shares one task list. We store only tasks;
dashboard "follow-ups" are derived on the fly from tasks, so there is no
second table and less data is stored.

2. New Tables
- `tasks`
  - `id` (uuid, primary key, auto-generated)
  - `title` (text, not null)
  - `owner` (text, not null) - person responsible
  - `due_date` (date) - nullable
  - `priority` (text, not null, default 'Medium') - High / Medium / Low
  - `type` (text, not null, default 'General')
  - `status` (text, not null, default 'To Do') - To Do / In Progress / Stuck / Done
  - `created_at` (timestamp, auto)

3. Security
- Enable RLS on `tasks`.
- Grant SELECT / INSERT / UPDATE / DELETE to anon + authenticated (shared single-tenant data).
- Four separate policies (select / insert / update / delete) allowing anon + authenticated.

4. Notes
- No meetings table: the user asked for minimal data storage.
- No user_id / auth: the app has no sign-in screen.
*/

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  owner text NOT NULL,
  due_date date,
  priority text NOT NULL DEFAULT 'Medium',
  type text NOT NULL DEFAULT 'General',
  status text NOT NULL DEFAULT 'To Do',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON tasks TO anon, authenticated;

DROP POLICY IF EXISTS "read_tasks" ON tasks;
CREATE POLICY "read_tasks" ON tasks FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_tasks" ON tasks;
CREATE POLICY "insert_tasks" ON tasks FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_tasks" ON tasks;
CREATE POLICY "update_tasks" ON tasks FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_tasks" ON tasks;
CREATE POLICY "delete_tasks" ON tasks FOR DELETE
TO anon, authenticated USING (true);
