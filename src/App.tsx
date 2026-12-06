import { useEffect, useState } from "react";
import Dashboard from "@/components/Dashboard";
import TaskBoard from "@/components/TaskBoard";
import NewMeeting from "@/components/NewMeeting";
import Review, { Suggestion } from "@/components/Review";
import { supabase } from "@/lib/supabase";
import { Task, FollowUp, Status, Priority, fromRow } from "@/data/sampleData";
import { LayoutDashboard, KanbanSquare, CalendarPlus, Loader2, Inbox } from "lucide-react";

type Screen = "dashboard" | "new-meeting" | "review" | "board";

type AiTask = {
  id: string;
  title: string;
  description: string;
  owner_name: string | null;
  due_date: string | null;
  priority: string;
  task_type: string;
};

const toDbRow = ({ title, owner, dueDate, priority, type, status }: Omit<Task, "id">) => ({
  title,
  owner,
  due_date: dueDate || null,
  priority,
  type,
  status,
});

export default function App() {
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [meetingSummary, setMeetingSummary] = useState("");
  const [lastMeeting, setLastMeeting] = useState<{ title: string; date: string; notes: string } | null>(null);

  const loadTasks = async () => {
    setTasks(null);
    setDbError(null);
    const { data, error: err } = await supabase.from("tasks").select("*").order("created_at");
    if (err) {
      setDbError(`Could not reach the database: ${err.message}. Showing sample data until it connects.`);
      setTasks([]);
      return;
    }
    setTasks((data ?? []).map(fromRow));
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const followUps: FollowUp[] = (tasks ?? []).map((t) => ({
    id: `f-${t.id}`,
    item: t.title,
    person: t.owner,
    dueDate: t.dueDate,
  }));

  const moveTask = (id: string, status: Status) => {
    setTasks((prev) => (prev ?? []).map((t) => (t.id === id ? { ...t, status } : t)));
    supabase.from("tasks").update({ status }).eq("id", id).then(
      ({ error }) => error && setDbError(`Could not save the move: ${error.message}. Changes may not persist.`),
      () => {}
    );
  };

  const toSuggestion = (t: AiTask): Suggestion => ({
    id: t.id,
    title: t.title,
    description: t.description,
    owner: t.owner_name ?? "",
    dueDate: t.due_date ?? "",
    priority: (t.priority === "High" || t.priority === "Low" ? t.priority : "Medium") as Priority,
    type: t.task_type || "Other",
  });

  const runExtract = async ({ title, date, notes }: { title: string; date: string; notes: string }) => {
    setLastMeeting({ title, date, notes });
    setScreen("review");
    setExtracting(true);
    setExtractError(null);
    try {
      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/extract-tasks`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ meetingDate: date, notes }),
      });
      const body = await resp.json().catch(() => null);
      if (!resp.ok || !body || typeof body.error === "string") {
        setExtractError(body?.error ?? "The AI service could not be reached. Please try again.");
        return;
      }
      const aiTasks: unknown = body.tasks;
      if (!Array.isArray(aiTasks)) {
        setExtractError("The AI returned an unexpected response. Please try again.");
        return;
      }
      setMeetingSummary(typeof body.summary === "string" ? body.summary : "");
      setSuggestions((aiTasks as AiTask[]).map(toSuggestion));
    } catch {
      setExtractError("The AI service could not be reached. Please try again.");
    } finally {
      setExtracting(false);
    }
  };

  const handleExtract = (title: string, date: string, notes: string) => {
    runExtract({ title, date, notes });
  };

  const handleRetryExtract = () => {
    if (lastMeeting) runExtract(lastMeeting);
  };

  const handleApproved = (approved: Suggestion[]) => {
    if (approved.length > 0) {
      const rows = approved.map((s) =>
        toDbRow({
          title: s.title,
          owner: s.owner || "Unassigned",
          dueDate: s.dueDate,
          priority: s.priority,
          type: s.type,
          status: "To Do" as const,
        })
      );
      (async () => {
        const { data, error: err } = await supabase.from("tasks").insert(rows).select();
        if (err || !data) {
          setDbError(`Could not save the approved tasks: ${err?.message ?? "unknown error"}.`);
          return;
        }
        setTasks((prev) => [...(data ?? []).map(fromRow), ...(prev ?? [])]);
      })();
    }
    setSuggestions([]);
    setMeetingSummary("");
    setLastMeeting(null);
    setScreen("board");
  };

  const navItems: { key: Screen; label: string; icon: typeof LayoutDashboard }[] = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "new-meeting", label: "New Meeting", icon: CalendarPlus },
    { key: "board", label: "Task Board", icon: KanbanSquare },
  ];

  if (tasks === null) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center gap-2 text-slate-500">
        <Loader2 size={18} className="animate-spin" /> Loading tasks…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center">
              <KanbanSquare size={16} className="text-white" />
            </div>
            <span className="font-semibold text-slate-800">Meet-to-Task</span>
          </div>
          <nav className="flex items-center gap-1">
            {navItems.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setScreen(key)}
                className={`flex items-center gap-1.5 text-sm font-medium rounded-lg px-3 py-1.5 transition-colors ${
                  screen === key || (key === "new-meeting" && screen === "review")
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {dbError && (
          <div className="mb-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-2 text-sm text-amber-800 flex items-center justify-between gap-3">
            <span>{dbError}</span>
            <button
              onClick={loadTasks}
              className="shrink-0 rounded-md bg-amber-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700 transition-colors"
            >
              Retry
            </button>
          </div>
        )}
        {screen === "dashboard" && (
          tasks.length === 0 ? (
            <div className="max-w-3xl mx-auto">
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
                <Inbox size={28} className="text-slate-300 mx-auto mb-4" />
                <p className="text-sm font-medium text-slate-700 mb-1">No tasks yet.</p>
                <p className="text-sm text-slate-500 mb-5">Go to New Meeting to extract tasks from your notes.</p>
                <button
                  onClick={() => setScreen("new-meeting")}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
                >
                  <CalendarPlus size={16} /> New Meeting
                </button>
              </div>
            </div>
          ) : (
            <Dashboard tasks={tasks} followUps={followUps} onGoToBoard={() => setScreen("board")} />
          )
        )}
        {screen === "new-meeting" && <NewMeeting onExtract={handleExtract} />}
        {screen === "review" && (
          <Review
            loading={extracting}
            error={extractError}
            suggestions={suggestions}
            meetingSummary={meetingSummary}
            onRetry={handleRetryExtract}
            onDone={handleApproved}
          />
        )}
        {screen === "board" && (
          tasks.length === 0 ? (
            <div className="max-w-3xl mx-auto">
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
                <Inbox size={28} className="text-slate-300 mx-auto mb-4" />
                <p className="text-sm font-medium text-slate-700 mb-1">No tasks yet.</p>
                <p className="text-sm text-slate-500 mb-5">Go to New Meeting to extract tasks from your notes.</p>
                <button
                  onClick={() => setScreen("new-meeting")}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
                >
                  <CalendarPlus size={16} /> New Meeting
                </button>
              </div>
            </div>
          ) : (
            <TaskBoard tasks={tasks} onMoveTask={moveTask} />
          )
        )}
      </main>
    </div>
  );
}
