const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const PRIORITIES = ["High", "Medium", "Low"];
const TASK_TYPES = ["Development", "Design", "Review", "Admin", "Follow-up", "Other"];

const SYSTEM_PROMPT = `You extract action items from meeting notes for a project-management app.
Respond with JSON only, no prose, in exactly this shape:
{"summary": "...", "tasks": [{"title": "...", "description": "...", "owner_name": "..." | null, "due_date": "YYYY-MM-DD" | null, "priority": "High|Medium|Low", "task_type": "Development|Design|Review|Admin|Follow-up|Other"}]}

Rules:
- "summary" is 1-3 sentences summarizing the meeting.
- Only extract real commitments or requests, not general discussion.
- Resolve relative dates like "Tuesday" or "next Friday" using the meeting date provided and the day calendar given in the user message. "Next Friday" and similar phrases mean the later possible occurrence (skip the nearest one). Always answer with the exact YYYY-MM-DD from the calendar.
- Never invent an owner or a due date. Use null when the notes don't say.
- Priority "High" if the notes say urgent or critical, mention a blocker, or give a deadline within a week of the meeting date. "Low" if described as low priority or nice to have. Otherwise "Medium".
- "task_type" must be one of: Development, Design, Review, Admin, Follow-up, Other. Pick the closest fit.`;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

type RawTask = {
  title?: unknown;
  description?: unknown;
  owner_name?: unknown;
  due_date?: unknown;
  priority?: unknown;
  task_type?: unknown;
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return json({ error: "Method not allowed." }, 405);
    }

    const body = await req.json().catch(() => null);
    const meetingDate: unknown = body?.meetingDate;
    const notes: unknown = body?.notes;
    if (
      typeof meetingDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(meetingDate) ||
      typeof notes !== "string" ||
      !notes.trim()
    ) {
      return json({ error: "A meeting date and non-empty notes are required." }, 400);
    }

    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) {
      return json(
        { error: "The AI key is not configured. Add OPENAI_API_KEY to the project secrets." },
        500
      );
    }

    const weekday = new Date(`${meetingDate}T00:00:00Z`).toLocaleDateString("en-US", {
      weekday: "long",
      timeZone: "UTC",
    });
    // Give the model an exact day-by-day calendar so "next Friday" style dates resolve correctly
    // regardless of its internal date arithmetic.
    const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const base = new Date(`${meetingDate}T00:00:00Z`);
    const calendar: string[] = [];
    for (let i = 1; i <= 21; i++) {
      const d = new Date(base);
      d.setUTCDate(d.getUTCDate() + i);
      calendar.push(`${d.toISOString().slice(0, 10)} = ${DAY_NAMES[d.getUTCDay()]}`);
    }
    const userPrompt = `Meeting date: ${meetingDate} (${weekday})\n\nDay calendar for reference (date = weekday):\n${calendar.join("\n")}\n\nMeeting notes:\n${notes.slice(0, 12000)}`;

    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error("OpenAI request failed:", resp.status, errText);
      let detail = "";
      try {
        detail = JSON.parse(errText)?.error?.message ?? "";
      } catch {
        detail = errText.slice(0, 200);
      }
      return json(
        { error: `The AI service rejected the request (${resp.status})${detail ? `: ${detail}` : "."}` },
        502
      );
    }

    const completion = await resp.json();
    const content: unknown = completion?.choices?.[0]?.message?.content;
    if (typeof content !== "string") {
      return json({ error: "The AI returned an unexpected response. Please try again." }, 502);
    }

    let parsed: { summary?: unknown; tasks?: unknown };
    try {
      parsed = JSON.parse(content);
    } catch {
      return json({ error: "The AI returned an unreadable response. Please try again." }, 502);
    }

    const rawTasks = Array.isArray(parsed.tasks) ? (parsed.tasks as RawTask[]) : [];
    const tasks = rawTasks
      .filter((t) => typeof t?.title === "string" && t.title.trim())
      .slice(0, 30)
      .map((t, i) => ({
        id: `s${i + 1}`,
        title: (t.title as string).trim(),
        description: typeof t.description === "string" ? t.description.trim() : "",
        owner_name: typeof t.owner_name === "string" && t.owner_name.trim() ? t.owner_name.trim() : null,
        due_date:
          typeof t.due_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.due_date) ? t.due_date : null,
        priority: PRIORITIES.includes(t.priority as string) ? (t.priority as string) : "Medium",
        task_type: TASK_TYPES.includes(t.task_type as string) ? (t.task_type as string) : "Other",
      }));

    return json({
      summary: typeof parsed.summary === "string" ? parsed.summary : "",
      tasks,
    });
  } catch (err) {
    console.error("extract-tasks error:", err);
    return json({ error: "Something went wrong while extracting tasks. Please try again." }, 500);
  }
});
