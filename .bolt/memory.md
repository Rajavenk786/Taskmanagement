# Project memory

## Product intent & audience

- App: **Meet-to-Task** — turns meeting notes into tasks; aimed at project managers.
- Flow: New Meeting (title, date, notes) → Extract → Review → accepted tasks land on Task Board (To Do) and feed Dashboard.
- Screens: Dashboard, New Meeting, Review (via Extract only), Task Board; top nav shows Dashboard / New Meeting / Task Board.
- Login screen deferred, not cancelled.
- Troubleshooting documented in `docs/issues-and-fixes.md`; `README.md` covers setup, screens, troubleshooting — including public-clone setup.
- **User is preparing to share the project publicly via LinkedIn**; helped draft an engaging post (pain-point opener, numbered flow, "hard part" credibility story, question CTA) plus tips: screen recording, repo link in first comment, hashtags, Tue–Thu posting. Offered follow-up post on the AI-dates debugging story.

## Brand personality & voice

- Clean, productivity-tool feel (Monday.com-inspired) — professional, efficient, status-at-a-glance.
- Empty states are friendly and action-oriented, guiding users to the next step.
- For self-promotion: authentic build-in-public voice works — relatable pain point first, technical honesty about AI judgment challenges as credibility signal.

## Visual design & UX direction

- Status colors: grey = To Do, blue = In Progress, red = Stuck, green = Done (cards, columns, headers).
- **Dashboard status cards match Task Board columns**: full colored header strip with status name in white, large count on white body.
- Dashboard also has: "Due in next 7 days" list; "At risk" list (overdue or Stuck, red); Follow-ups table derived from tasks.
- Task Board: 4 colored columns with counts; drag-and-drop persists status instantly. Cards show title, type, priority badge, owner, due date; overdue dates red.
- New Meeting: title, date, large notes textarea, Extract (requires title + notes).
- Review: editable rows (title, owner, due date, priority, type) with Accept/Reject and "Approve all"; "Extracting…" state; friendly error with Retry.

## Decisions, constraints & rationale

- DB persistence live: tasks load from DB; drag-and-drop and Review approvals save immediately. Sample-task seeding removed; app starts empty except user's preserved AI-extracted tasks (e.g. "Fix checkout bug").
- Schema: **single `tasks` table only**; Follow-ups derived. No meetings table yet.
- **AI extraction verified end-to-end.** Server calls OpenAI (`gpt-4o-mini`); key from secret `OPENAI_API_KEY`. JSON-only output: `summary` + `tasks[]` (`title`, `description`, `owner_name`/`due_date` null-safe, `priority`, `task_type`). Only real commitments; never invent owner/due date; priority rules: High if urgent/deadline ≤7 days, Low if "nice to have", else Medium.
- **Relative-date resolution**: server injects day-by-day calendar (~3 weeks after meeting date); "next Friday" resolves to the **later** occurrence. Vague deadlines resolved permissively; user edits dates on Review.
- **Repo is public (user confirmed)** — audited, no secrets in code (OpenAI key only in Bolt Secrets; `.env` gitignored). Public clones need own DB connection + OpenAI key (README covers). Risk noted: open DB read/write rules (single-tenant demo) — tighten if real data is added.
- Resolved issues logged in `docs/issues-and-fixes.md`: DB attach; `dueDate`/`due_date` mapping; error fallback + Retry; Review stale-suggestions re-sync; relative-date calendar injection; OpenAI auth/credits; sample tasks removed.
- Stack/tooling conventions (JSX, Tailwind, lucide-react, `@/` alias, no extra UI packages) are governed by `.bolt/prompt`. Build runs cleanly.

## Open questions & assumptions

- **Pending user decision**: vague-deadline convention ("before X", "end of the week") — latest satisfying day vs treat as Friday; edit-on-Review is the workaround.
- Regression test plan for extraction date handling requested, not yet delivered.
- `summary` is discarded after review; a `meetings` table may be needed to save notes/summaries.
- Assumed statuses To Do/In Progress/Stuck/Done; priorities High/Medium/Low; types Development/Design/Review/Admin/Follow-up/Other.
- Login/auth unimplemented; single-tenant schema; open DB rules acceptable for demo only.
- Whether preserved AI-extracted tasks should be deleted for a fully empty board is up to the user.
- Pending: whether user wants tone tuning or a follow-up post (debugging/AI-dates story) for LinkedIn.