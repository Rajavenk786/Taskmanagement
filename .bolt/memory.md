# Project memory

## Product intent & audience

- App: **Meet-to-Task** — turns meeting notes into tasks; aimed at project managers.
- Flow: New Meeting (title, date, pasted notes) → Extract → Review → approved tasks land on Task Board To Do + Dashboard follow-ups. Dashboard gives oversight.
- **Screens built**: Dashboard, New Meeting, Review (not in top nav), Task Board. Top nav shows Dashboard, New Meeting, Task Board only.
- Login screen remains deferred, not cancelled.

## Brand personality & voice

- Clean, productivity-tool feel (Monday.com-inspired) — professional, efficient, status-at-a-glance.

## Visual design & UX direction

- Shared top navigation bar across screens; Review is intentionally excluded (reached via Extract).
- Status color coding across dashboard cards and board columns: grey = To Do, blue = In Progress, red = Stuck, green = Done.
- Dashboard: four count cards per status; "Due in the next 7 days" list; "At risk" list (overdue or Stuck) flagged red; Follow-ups table (item, person responsible, due date).
- Task Board: 4 columns with colored headers and per-column counts; drag-and-drop updates status instantly. Task cards show title, type, priority badge, owner, due date; overdue dates highlighted red.
- New Meeting: title field, date field, large notes textarea, Extract button (requires title + notes).
- Review: 4 hardcoded suggested tasks as editable in-place rows — title, owner, due date, priority dropdown (High/Medium/Low), type — each with Accept/Reject buttons; "Approve all" in header.

## Decisions, constraints & rationale

- User chose incremental scope: Dashboard + Board first, then New Meeting + Review; same style and nav throughout.
- Shared in-memory task state so Review approvals feed Board (To Do) and Dashboard follow-ups (owner → responsible, due date carried over).
- Extract is stubbed: always returns the same 4 hardcoded sample suggestions; no AI call yet.
- Stack/tooling conventions (JSX, Tailwind, lucide-react, `@/` alias, no extra UI packages) are governed by `.bolt/prompt`.

## Open questions & assumptions

- **Supabase migration requested but BLOCKED**: every database tool returns "You do not have permission to configure a database for this project" — no database is attached; provisioning is account-level. No code changes made (app left untouched to avoid breaking it). User must attach the Bolt database via the database icon at top center (owner role required if project is shared), then ask to continue.
- **Planned once unblocked**: tables `meetings` (id, user_id, title, meeting_date, raw_notes, summary, created_at) and `tasks` (id, user_id, meeting_id optional, title, description, owner_name, due_date optional, priority High/Medium/Low, task_type, status To Do/In Progress/Stuck/Done, created_at) with RLS per-user isolation; Login screen (email/password sign-up + sign-in, no email confirmation so accounts work immediately); Log out button in top nav; Extract saves the meeting; approved Review tasks insert with status To Do; drag-and-drop persists status; all Dashboard lists read from DB. Review's 4 suggestions stay hardcoded.
- Assumed statuses exactly To Do/In Progress/Stuck/Done; priorities High/Medium/Low; task types have no fixed taxonomy.
- Rejected suggestions hidden on re-extract: unaddressed.