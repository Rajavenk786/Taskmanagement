# Meet-to-Task

Turns meeting notes into tasks. Paste your meeting notes, let the AI pull out the real commitments, review and tweak them, and they land on a task board — with a dashboard giving you status at a glance.

## What you need before starting

1. **Node.js** (version 18 or newer) — to run the app.
2. **A Bolt database attached to this project.** The app stores all tasks in Bolt's database (Supabase under the hood). If you open this project in Bolt, the database is already connected — nothing to do. The connection details live in the `.env` file.
3. **An OpenAI API key** — used by the extraction feature. Add it as a secret named `OPENAI_API_KEY` (in Bolt: database icon at the top center → Secrets → Name `OPENAI_API_KEY`, paste your key, Save). The key is only used by the server function; the browser never sees it. You also need credits on that OpenAI account (platform.openai.com → billing).

## Running locally

```bash
npm install
npm run dev
```

Then open the printed local URL (usually http://localhost:5173).

## How to use the app

1. **New Meeting** — give the meeting a title and date, paste your notes, click **Extract**.
2. **Review** — the AI suggests tasks. Edit any row (title, owner, due date, priority, type), then Accept or Reject each one, or **Approve all**.
3. **Task Board** — approved tasks appear here, organized into To Do / In Progress / Stuck / Done. Drag cards between columns; the new status saves instantly.
4. **Dashboard** — status counts, what's due in the next 7 days, at-risk tasks, and follow-ups.

## How the AI extraction works

When you click Extract, the browser sends the meeting date and notes to a server function (`supabase/functions/extract-tasks`), which calls OpenAI's `gpt-4o-mini` and returns structured JSON. The prompt tells the model to extract only real commitments, never invent owners or due dates, and to resolve relative dates ("next Friday", "by Tuesday") against a day-by-day calendar built from your meeting date. Vague deadlines ("before the end of the week") resolve permissively — you can edit any date on the Review screen.

## Troubleshooting

See `docs/issues-and-fixes.md` for the full history of issues hit during development and how each was resolved. The common one: if extraction fails with a message about the AI service, check that the `OPENAI_API_KEY` secret exists and the OpenAI account still has credits.
