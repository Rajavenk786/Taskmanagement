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
- Review: hardcoded sample suggestions as editable rows (title, owner, due date, priority High/Medium/Low, type) with Accept/Reject and "Approve all".

## Decisions, constraints & rationale

- DB now connected and wired (previous permission blocker resolved). Persistence is live: tasks load from DB, seed sample tasks on first run, drag-and-drop and Review approvals save immediately.
- Minimal-storage schema chosen per user: **single `tasks` table only**; Dashboard Follow-ups derived from tasks instead of a separate table. No meetings table yet.
- Stack/tooling conventions (JSX, Tailwind, lucide-react, `@/` alias, no extra UI packages) are governed by `.bolt/prompt`.

## Open questions & assumptions

- Assumed statuses exactly To Do/In Progress/Stuck/Down priorities High/Medium/Low; task types have no fixed taxonomy.
- Extract is stubbed (fixed sample suggestions); no AI call, no meeting records persisted — a `meetings` table may be needed later if real meeting notes/summaries must be saved.
- Login/auth still unimplemented; single-tenant schema assumed for now.
- Rejected suggestions hidden on re-extract: unaddressed.
- Verify sample-task seeding behaves correctly on first load in user's environment.