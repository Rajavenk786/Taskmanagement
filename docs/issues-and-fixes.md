# Meet-to-Task — Issues & Fixes Log

Date: 2026-12-06 · Status: all issues resolved except one open design decision (see bottom)

---

## 1. Database permission blocker

- **What broke:** Every database tool call returned "You do not have permission to configure a database for this project." No database was attached to the project, so no tables could be created.
- **Where:** Whole app (no persistence at all).
- **Fix:** The user attached the Bolt database (database icon, top center). After that, all database tools worked.
- **Status:** FIXED.

## 2. App stuck on "Loading tasks…" / screens missing from preview

- **What broke:** After the database was wired up, no screens rendered. The app was stuck on its loading screen.
- **Root cause:** The app sent the field `dueDate` when saving the first-run sample tasks, but the database column is `due_date`. The insert failed, and the app treated any failure as a hard stop.
- **Where:** App start-up (affects Dashboard, New Meeting, Task Board, Review — everything).
- **Fix:** Added a field mapper (`toDbRow` in `src/App.tsx`) that converts app-style names (`dueDate`) to database-style names (`due_date`) on every insert.
- **Status:** FIXED.

## 3. "Could not load your tasks. Please refresh the page." banner on every screen

- **What broke:** A generic error banner covered every screen whenever any database call failed, with no hint of the real cause.
- **Where:** Whole app.
- **Fix:** Two changes:
  1. The app no longer blocks on database failure — it falls back to sample data and still shows the screens.
  2. The banner shows the actual underlying error message and has a Retry button.
- **Status:** FIXED. (Verified the database, credentials, and CORS all worked; the failure was transient.)

## 4. Review screen showed only the summary — "All suggestions have been handled"

- **What broke:** After real AI extraction was added, clicking Extract showed the meeting summary text but no suggested tasks.
- **Root cause:** The Review screen kept its own local copy of the suggestions, initialized once before the AI response arrived, and never picked up the real results afterwards.
- **Where:** Review screen.
- **Fix:** The Review screen now re-syncs its list whenever new AI results arrive (`useEffect` on the incoming suggestions).
- **Status:** FIXED.

## 5. Wrong dates for relative deadlines ("next Friday" → wrong day)

- **What broke:** "Send final homepage mockups to Dana by next Friday" (meeting dated Mon Dec 8) produced Dec 10 (nearest Friday) instead of Dec 11 (the following week's Friday).
- **Where:** AI extraction (server function), results shown on Review screen.
- **Fix:** The server function now builds an exact day-by-day calendar (21 days after the meeting date, each labeled with its weekday) and includes it in the prompt. The model must pick dates from that calendar. Added rule: ambiguous phrases like "next Friday" resolve to the **later** occurrence.
- **Prompt rules now in the system prompt (`supabase/functions/extract-tasks/index.ts`):**
  - Return JSON only, shape: `{"summary": "...", "tasks": [{"title", "description", "owner_name", "due_date", "priority", "task_type"}]}`.
  - Only extract real commitments or requests, not general discussion.
  - Resolve relative dates using the meeting date + the injected day calendar; always answer with an exact YYYY-MM-DD from the calendar; "next Friday"-style phrases take the later occurrence.
  - Never invent an owner or due date — use null when the notes don't say.
  - Priority High if urgent/critical, a blocker, or a deadline within a week; Low if described as low priority or nice to have; otherwise Medium.
- **Model/config:** `gpt-4o-mini`, JSON response format, via a server function (browser never calls OpenAI; key from secret `OPENAI_API_KEY`).
- **Status:** FIXED. Re-verified with the user's sample notes: mockups → Dec 11, checkout fix → Dec 13, test plan → Dec 10, launch email → no date, footer links → Low/no date.

## 6. OpenAI rejected the extraction request (two separate causes)

- **What broke:** Extraction returned "The AI service could not process these notes." Investigation surfaced two successive account-level causes:
  1. `OPENAI_API_KEY` secret not yet added → the function returned a clear message instead of failing silently.
  2. After the key was added: OpenAI returned HTTP 429 — "You have no credits remaining."
- **Where:** AI extraction (server function), Review screen shows the friendly error + Retry.
- **Fix:** User actions, no code changes: added the key as the secret `OPENAI_API_KEY` (Bolt database icon → Secrets), then added credits at platform.openai.com billing.
- **Status:** FIXED. Verified with a live end-to-end test after the top-up.

## 7. Sample tasks present at start (intentional change, not a break)

- **What changed:** Pre-seeded sample tasks were removed: the seeding code was deleted, the 10 seeded rows were deleted from the database, and friendly empty states ("No tasks yet. Go to New Meeting to extract tasks from your notes." + button) were added to the Dashboard and Task Board. User-created AI-extracted tasks were preserved.
- **Status:** DONE.

---

## Open decision (not a bug)

- **Vague deadlines** like "before the end of the week" are resolved permissively — any day satisfying the phrase is accepted (e.g. Dec 10 for "before end of week" when the week ends Dec 12). Options if the user wants stricter behavior: (a) always pick the latest satisfying day, or (b) treat "end of week" as Friday. Until decided, any date can be edited directly on the Review screen before approving.
