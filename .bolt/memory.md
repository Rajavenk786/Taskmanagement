# Project memory

## Product intent & audience

- App: **Meet-to-Task** — turns meeting notes into tasks; aimed at project managers.
- Flow: New Meeting (title, date, notes) → Extract → Review → accepted tasks land on Task Board (To Do) and feed Dashboard.
- Screens: Dashboard, New Meeting, Review (reached via Extract, not in nav), Task Board; shared top nav shows Dashboard / New Meeting / Task Board.
- Login screen still deferred, not cancelled.
- Troubleshooting history is documented in `docs/issues-and-fixes.md`; a `README.md` covers prerequisites, run steps, screen guide, troubleshooting.

## Brand personality & voice

- Clean, productivity-tool feel (Monday.com-inspired) — professional, efficient, status-at-a-glance.
- Empty states are friendly and action-oriented, guiding users to the next step.

## Visual design & UX direction

- Status colors: grey = To Do, blue = In Progress, red = Stuck, green = Done (cards, columns, headers).
- **Dashboard status cards match Task Board columns**: full colored header strip with status name in white, large count on white body.
- Dashboard also has: "Due in next 7 days" list; "At risk" list (overdue or Stuck, red); Follow-ups table derived from tasks.
- Task Board: 4 columns with colored headers + counts; drag-and-drop persists status instantly. Cards show title, type, priority badge, owner, due date; overdue dates red.
- New Meeting: title, date, large notes textarea, Extract (requires title + notes).
- Review: editable rows (title, owner, due date, priority, type) with Accept/Reject and "Approve all"; "Extracting…" loading state; friendly error with Retry.

## Decisions, constraints & rationale

- DB persistence live: tasks load from DB; drag-and-drop and Review approvals save immediately. Sample-task seeding removed; app starts empty, except the user's own AI-extracted tasks (e.g. "Fix checkout bug") deliberately preserved.
- Schema: **single `tasks` table only**; Follow-ups derived from tasks. No meetings table yet.
- **AI extraction is real and verified end-to-end.** Server calls OpenAI (`gpt-4o-mini`); key from secret `OPENAI_API_KEY`. JSON-only output: `summary` + `tasks[]` (`title`, `description`, `owner_name`/`due_date` null-safe, `priority`, `task_type`). Only real commitments; never invent owner/due date; priority rules: High if urgent/deadline ≤7 days, Low if "nice to have", else Medium.
- **Relative-date resolution**: server injects a day-by-day calendar (~3 weeks after meeting date); "next Friday"-style resolves to the **later** occurrence. Vague deadlines resolve permissively; user edits dates on Review.
- **Repo made public (user confirmed)** — audited: no secrets in code (OpenAI key only in Bolt Secrets; `.env` gitignored). Public clones need their own DB connection + OpenAI key; README covers this. Noted risk: DB uses open read/write rules (single-tenant demo), so anyone with the public connection values can read/write task data — fine for demo data, but tighten rules if real data is added.
- **Resolved issues (per `docs/issues-and-fixes.md`)**: DB attach; `dueDate`/`due_date` mapping; error fallback + Retry; Review stale-suggestions re-sync; relative-date calendar injection; OpenAI auth/credits; sample tasks removed.
- Stack/tooling conventions (JSX, Tailwind, lucide-react, `@/` alias, no extra UI packages) are governed by `.bolt/prompt`. Build runs cleanly.

## Open questions & assumptions

- **Pending user decision**: vague-deadline convention ("before X", "end of the week") — latest satisfying day vs treat as Friday; edit-on-Review is the workaround.
- Regression test plan for extraction date handling requested, not yet delivered.
- `summary` is discarded after review; a `meetings` table may be needed to save notes/summaries.
- Assumed statuses To Do/In Progress/Stuck/Done; priorities High/Medium/Low; types Development/Design/Review/Admin/Follow-up/Other.
- Login/auth unimplemented; single-tenant schema; DB access rules intentionally open (acceptable for demo only).
- Whether preserved AI-extracted tasks should be deleted for a fully empty board is up to the user.