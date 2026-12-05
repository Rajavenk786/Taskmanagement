import { useEffect, useState } from "react";
import Dashboard from "@/components/Dashboard";
import TaskBoard from "@/components/TaskBoard";
import NewMeeting from "@/components/NewMeeting";
import Review, { Suggestion } from "@/components/Review";
import { supabase } from "@/lib/supabase";
import { Task, FollowUp, Status, initialTasks, fromRow } from "@/data/sampleData";
import { LayoutDashboard, KanbanSquare, CalendarPlus, Loader2 } from "lucide-react";

type Screen = "dashboard" | "new-meeting" | "review" | "board";

const toDbRow = ({ title, owner, dueDate, priority, type, status }: Omit<Task, "id">) => ({
  title,
  owner,
  due_date: dueDate || null,
  priority,
  type,
  status,
});

const seedTasks = initialTasks.map(({ id: _id, ...t }) => toDbRow(t));

export default function App() {
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error: err } = await supabase.from("tasks").select("*").order("created_at");
      if (err) {
        setError("Could not load your tasks. Please refresh the page.");
        return;
      }
      if (!data || data.length === 0) {
        const { data: inserted, error: seedErr } = await supabase
          .from("tasks")
          .insert(seedTasks)
          .select();
        if (seedErr) {
          setError("Could not load your tasks. Please refresh the page.");
          return;
        }
        setTasks((inserted ?? []).map(fromRow));
      } else {
        setTasks(data.map(fromRow));
      }
    })();
  }, []);

  const followUps: FollowUp[] = (tasks ?? []).map((t) => ({
    id: `f-${t.id}`,
    item: t.title,
    person: t.owner,
    dueDate: t.dueDate,
  }));

  const moveTask = (id: string, status: Status) => {
    setTasks((prev) => (prev ?? []).map((t) => (t.id === id ? { ...t, status } : t)));
    supabase.from("tasks").update({ status }).eq("id", id).then(() => {}, () => {});
  };

  const handleExtract = () => setScreen("review");

  const handleApproved = (approved: Suggestion[]) => {
    if (approved.length > 0) {
      const rows = approved.map((s) => toDbRow({ ...s, status: "To Do" as const }));
      (async () => {
        const { data, error: err } = await supabase.from("tasks").insert(rows).select();
        if (err || !data) {
          setError("Could not save the approved tasks. Please try again.");
          return;
        }
        setTasks((prev) => [...(data ?? []).map(fromRow), ...(prev ?? [])]);
      })();
    }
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
        {error ? (
          <p className="text-sm">{error}</p>
        ) : (
          <>
            <Loader2 size={18} className="animate-spin" /> Loading tasks…
          </>
        )}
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
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        {screen === "dashboard" && (
          <Dashboard tasks={tasks} followUps={followUps} onGoToBoard={() => setScreen("board")} />
        )}
        {screen === "new-meeting" && <NewMeeting onExtract={handleExtract} />}
        {screen === "review" && <Review onDone={handleApproved} />}
        {screen === "board" && <TaskBoard tasks={tasks} onMoveTask={moveTask} />}
      </main>
    </div>
  );
}
