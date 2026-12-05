# Project memory

## Product intent & audience

- App: **Meet-to-Task** — turns meeting notes into tasks; aimed at project managers.
- Flow: New Meeting (title, date, notes) → Extract → Review → accepted tasks land on Task Board (To Do) and feed Dashboard. Dashboard gives oversight.
- Screens: Dashboard, New Meeting, Review (reached via Extract, not in nav), Task Board; shared top nav shows Dashboard / New Meeting / Task Board.
- Login screen still deferred, not cancelled.

## Brand personality & voice

- Clean, productivity-tool feel (Monday.com-inspired) — professional, efficient, status-at-a-glance.

## Visual design & UX direction

- Status colors: grey = To Do, blue = In Progress, red = Stuck, green = Done (cards, columns, headers).
- Dashboard: four status count cards; "Due in next 7 days" list; "At risk" list (overdue or Stuck, red); Follow-ups table derived from tasks (item, owner, due date).
- Task Board: 4 columns with colored headers + counts; drag-and-drop persists status instantly. Cards show title, type, priority badge, owner, due date; overdue dates red.
- New Meeting: title, date, large notes textarea, Extract (requires title + notes).
- Review: AI-suggested tasks as editable rows (title, owner, due date, priority High/Medium/Low, type) with Accept/Reject and "Approve all". While Extract runs: "Extracting…" loading state; on failure or empty notes: friendly error with Retry button.

## Decisions, constraints & rationale

- DB connected and persistence live: tasks load from DB, seed sample tasks on first run, drag-and-drop and Review approvals save immediately.
- Minimal-storage schema per user: **single `tasks` table only**; Dashboard Follow-ups derived from tasks. No meetings table yet.
- **AI extraction is real**: server function calls OpenAI (`gpt-4o-mini`, low-cost choice); browser never calls OpenAI; key read from secret `OPENAI_API_KEY` (server returns clear message if missing). Sends meeting date + notes; model instructed to return JSON only with `summary` + `tasks[]` (`title`, `description`, `owner_name`/`due_date` null-safe, `priority`, `task_type`). Prompt rules: only real commitments/requests (not general discussion); resolve relative dates against meeting date; never invent owner/due date (null if absent); High if urgent/critical/blocker/deadline ≤7 days, Low if "nice to have"/low priority, else Medium.
- Stack/tooling conventions (JSX, Tailwind, lucide-react, `@/` alias, no extra UI packages) are governed by `.bolt/prompt`.

## Open questions & assumptions

- **OpenAI account has no credits/billing set up** (verified end-to-end: server function deployed, key valid and received, OpenAI declines calls for lack of credit). User must add credits at platform.openai.com billing; no code change needed — Retry after topping up.
- AI-extracted tasks are not persisted as meetings; `summary` currently discarded after review — a `meetings` table may be needed if notes/summaries must be saved.
- Assumed statuses exactly To Do/In Progress/Stuck/Done; priorities High/Medium/Low; task types fixed to Development/Design/Review/Admin/Follow-up/Other (AI taxonomy).
- Login/auth still unimplemented; single-tenant schema assumed.
- Verify sample-task seeding behaves correctly on first load in user's environment.