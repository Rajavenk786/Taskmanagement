# Project memory

## Product intent & audience

- App: **Meet-to-Task** — turns meeting notes into tasks; aimed at project managers.
- Flow: New Meeting (title, date, notes) → Extract → Review → accepted tasks land on Task Board (To Do) and feed Dashboard.
- Screens: Dashboard, New Meeting, Review (reached via Extract, not in nav), Task Board; shared top nav shows Dashboard / New Meeting / Task Board.
- Login screen still deferred, not cancelled.
- Troubleshooting history is documented in `docs/issues-and-fixes.md` (issue, screen, prompt, fix status).

## Brand personality & voice

- Clean, productivity-tool feel (Monday.com-inspired) — professional, efficient, status-at-a-glance.
- Empty states are friendly and action-oriented, guiding users to the next step rather than just stating absence.

## Visual design & UX direction

- Status colors: grey = To Do, blue = In Progress, red = Stuck, green = Done (cards, columns, headers).
- **Dashboard status cards match Task Board columns**: full colored header strip with status name in white, large count below on white body (tiny dots removed for stronger color visibility).
- Dashboard also has: "Due in next 7 days" list; "At risk" list (overdue or Stuck, red); Follow-ups table derived from tasks. Friendly empty state links to New Meeting.
- Task Board: 4 columns with colored headers + counts; drag-and-drop persists status instantly. Cards show title, type, priority badge, owner, due date; overdue dates red.
- New Meeting: title, date, large notes textarea, Extract (requires title + notes).
- Review: AI-suggested tasks as editable rows (title, owner, due date, priority High/Medium/Low, type) with Accept/Reject and "Approve all". "Extracting…" loading state; friendly error with Retry.

## Decisions, constraints & rationale

- DB persistence live: tasks load from DB; drag-and-drop and Review approvals save immediately. Sample-task seeding removed; app starts empty. Existing seeded tasks deleted from DB, but the user's own AI-extracted tasks (e.g. "Fix checkout bug") were deliberately preserved.
- Schema: **single `tasks` table only**; Follow-ups derived from tasks. No meetings table yet.
- **AI extraction is real and verified end-to-end.** Server function calls OpenAI (`gpt-4o-mini`); browser never calls OpenAI; key from secret `OPENAI_API_KEY`. JSON-only output: `summary` + `tasks[]` (`title`, `description`, `owner_name`/`due_date` null-safe, `priority`, `task_type`). Prompt rules: only real commitments; never invent owner/due date (null if absent); High if urgent/critical/deadline ≤7 days, Low if "nice to have", else Medium.
- **Relative-date resolution**: server injects an exact day-by-day calendar (~3 weeks after meeting date) into the prompt; model must pick dates from it; "next Friday"-style phrases resolve to the **later** occurrence.
- **Vague deadlines ("end of the week"-style) resolve permissively** — any day satisfying the phrase is accepted; user may edit dates on Review rows.
- **Shareability/portability**: added a `README.md` (prerequisites, run steps `npm install` / `npm run dev`, screen guide, troubleshooting) so other editors can run the project unaided. Two external dependencies a copy cannot include: DB connection details (in `.env`, deliberately unshared) and the `OPENAI_API_KEY` secret (each editor uses the same Bolt project or adds their own key + OpenAI credits). Without both, the copy starts but shows the error state and extraction fails — README explains this up front so it doesn't read as a bug.
- **Resolved issues (all fixed, per `docs/issues-and-fixes.md`)**: DB attach (user action); `dueDate` vs `due_date` field-name mismatch (mapped on save); generic error banner → screens render with fallback + real error + Retry; Review stale-suggestions (re-sync on AI result); wrong relative dates (calendar injection); OpenAI auth/credits (user added secret, topped up); sample tasks removed.
- Stack/tooling conventions (JSX, Tailwind, lucide-react, `@/` alias, no extra UI packages) are governed by `.bolt/prompt`. Build runs cleanly.

## Open questions & assumptions

- **Pending user decision**: vague-deadline convention ("before X", "end of the week") — latest satisfying day vs treat as Friday. Edit-on-Review is the workaround; awaiting user's choice.
- User wanted a regression test plan for extraction date handling — not yet delivered.
- `summary` is discarded after review; a `meetings` table may be needed if notes/summaries must be saved.
- Assumed statuses exactly To Do/In Progress/Stuck/Done; priorities High/Medium/Low; types Development/Design/Review/Admin/Follow-up/Other (AI taxonomy).
- Login/auth still unimplemented; single-tenant schema assumed.
- Whether preserved AI-extracted tasks should also be deleted for a fully empty board is up to the user; empty states appear only at zero tasks.