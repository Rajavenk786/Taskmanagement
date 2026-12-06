# Project memory

## Product intent & audience

- App: **Meet-to-Task** — turns meeting notes into tasks; aimed at project managers.
- Flow: New Meeting (title, date, notes) → Extract → Review → accepted tasks land on Task Board (To Do) and feed Dashboard.
- Screens: Dashboard, New Meeting, Review (reached via Extract, not in nav), Task Board; shared top nav shows Dashboard / New Meeting / Task Board.
- Login screen still deferred, not cancelled.

## Brand personality & voice

- Clean, productivity-tool feel (Monday.com-inspired) — professional, efficient, status-at-a-glance.
- Empty states are friendly and action-oriented, guiding users to the next step rather than just stating absence.

## Visual design & UX direction

- Status colors: grey = To Do, blue = In Progress, red = Stuck, green = Done (cards, columns, headers).
- **Dashboard status cards match Task Board columns**: full colored header strip with status name in white, large count below on white body. Tiny color dots removed — user wanted stronger color visibility.
- Dashboard also has: "Due in next 7 days" list; "At risk" list (overdue or Stuck, red); Follow-ups table derived from tasks. Friendly empty state when no tasks: "No tasks yet. Go to New Meeting to extract tasks from your notes." with a button linking to New Meeting.
- Task Board: 4 columns with colored headers + counts; drag-and-drop persists status instantly. Cards show title, type, priority badge, owner, due date; overdue dates red. Same friendly empty state with New Meeting button.
- New Meeting: title, date, large notes textarea, Extract (requires title + notes).
- Review: AI-suggested tasks as editable rows (title, owner, due date, priority High/Medium/Low, type) with Accept/Reject and "Approve all". "Extracting…" loading state; friendly error with Retry.

## Decisions, constraints & rationale

- DB persistence live: tasks load from DB; drag-and-drop and Review approvals save immediately. Sample-task seeding removed; app intentionally starts empty. Existing seeded tasks deleted from DB.
- User's own AI-extracted tasks (e.g. "Fix checkout bug", "Review privacy policy") were deliberately preserved during seed cleanup — only seeded samples deleted.
- Schema: **single `tasks` table only**; Dashboard Follow-ups derived from tasks. No meetings table yet.
- **AI extraction is real and verified end-to-end.** Server function calls OpenAI (`gpt-4o-mini`); browser never calls OpenAI; key from secret `OPENAI_API_KEY`. Model returns JSON only: `summary` + `tasks[]` (`title`, `description`, `owner_name`/`due_date` null-safe, `priority`, `task_type`). Prompt rules: only real commitments; never invent owner/due date (null if absent); High if urgent/critical/deadline ≤7 days, Low if "nice to have", else Medium.
- **Relative-date resolution**: server injects an exact day-by-day calendar (~3 weeks after meeting date) into the prompt; model must pick dates from it. Convention: ambiguous phrases like "next Friday" resolve to the **later** occurrence.
- **Vague deadlines ("end of the week"-style) resolve permissively** — any day satisfying the phrase is accepted; user may edit dates on Review rows. No prompt rule change made.
- Stack/tooling conventions (JSX, Tailwind, lucide-react, `@/` alias, no extra UI packages) are governed by `.bolt/prompt`.

## Open questions & assumptions

- **Pending user decision**: convention for vague deadlines ("before X", "end of the week") — latest satisfying day vs treat as Friday. No prompt rule added yet; edit-on-Review is the workaround.
- User mentioned wanting a regression test plan for extraction date handling — not yet delivered.
- AI-extracted tasks are not persisted as meetings; `summary` discarded after review — a `meetings` table may be needed if notes/summaries must be saved.
- Assumed statuses exactly To Do/In Progress/Stuck/Done; priorities High/Medium/Low; types Development/Design/Review/Admin/Follow-up/Other (AI taxonomy).
- Login/auth still unimplemented; single-tenant schema assumed.
- Whether the user wants their preserved AI-extracted tasks deleted for a fully empty board is up to them; empty states appear only at zero tasks.