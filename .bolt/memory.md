# Project memory

## Product intent & audience

- App: **Meet-to-Task** — turns meeting notes into tasks; aimed at project managers.
- Flow: New Meeting (title, date, notes) → Extract → Review → accepted tasks land on Task Board (To Do) and feed Dashboard.
- Screens: Dashboard, New Meeting, Review (reached via Extract, not in nav), Task Board; shared top nav shows Dashboard / New Meeting / Task Board.
- Login screen still deferred, not cancelled.

## Brand personality & voice

- Clean, productivity-tool feel (Monday.com-inspired) — professional, efficient, status-at-a-glance.

## Visual design & UX direction

- Status colors: grey = To Do, blue = In Progress, red = Stuck, green = Done (cards, columns, headers).
- Dashboard: four status count cards; "Due in next 7 days" list; "At risk" list (overdue or Stuck, red); Follow-ups table derived from tasks.
- Task Board: 4 columns with colored headers + counts; drag-and-drop persists status instantly. Cards show title, type, priority badge, owner, due date; overdue dates red.
- New Meeting: title, date, large notes textarea, Extract (requires title + notes).
- Review: AI-suggested tasks as editable rows (title, owner, due date, priority High/Medium/Low, type) with Accept/Reject and "Approve all". "Extracting…" loading state; friendly error with Retry.

## Decisions, constraints & rationale

- DB persistence live: tasks load from DB, seed sample tasks on first run; drag-and-drop and Review approvals save immediately.
- Schema: **single `tasks` table only**; Dashboard Follow-ups derived from tasks. No meetings table yet.
- **AI extraction is real and verified end-to-end.** Server function calls OpenAI (`gpt-4o-mini`); browser never calls OpenAI; key from secret `OPENAI_API_KEY`. Model returns JSON only: `summary` + `tasks[]` (`title`, `description`, `owner_name`/`due_date` null-safe, `priority`, `task_type`). Prompt rules: only real commitments; never invent owner/due date (null if absent); High if urgent/critical/deadline ≤7 days, Low if "nice to have", else Medium.
- **Relative-date resolution**: server injects an exact day-by-day calendar (~3 weeks after meeting date) into the prompt; model must pick dates from it. Verified with meeting Mon Dec 8 sample notes (mockups → Dec 11, checkout fix → Dec 13, test plan → Dec 10, launch email no date, footer links Low no date). Convention: ambiguous phrases like "next Friday" resolve to the **later** occurrence.
- **"End of the week"-style vague deadlines are a known behavior, not a bug**: user reported test-plan task showing Dec 10 ("before the end of the week"); explained Dec 10 is valid since notes pin no exact day (any of Dec 9–11 fits). Offered convention options — "latest day that satisfies the phrase" (→ Dec 11) or "end-of-week = Friday" (→ Dec 12). **User has not yet chosen a convention**; workaround = edit date on Review row.
- Stack/tooling conventions (JSX, Tailwind, lucide-react, `@/` alias, no extra UI packages) are governed by `.bolt/prompt`.

## Open questions & assumptions

- **Pending user decision**: convention for vague deadlines ("before X", "end of the week") — latest satisfying day vs treat as Friday. No prompt rule added yet.
- User also mentioned wanting a regression test plan for extraction date handling — not yet delivered.
- AI-extracted tasks are not persisted as meetings; `summary` discarded after review — a `meetings` table may be needed if notes/summaries must be saved.
- Assumed statuses exactly To Do/In Progress/Stuck/Done; priorities High/Medium/Low; types Development/Design/Review/Admin/Follow-up/Other (AI taxonomy).
- Login/auth still unimplemented; single-tenant schema assumed.
- Verify sample-task seeding behaves correctly on first load in user's environment.