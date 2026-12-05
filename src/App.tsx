import { useState } from "react";
import Dashboard from "@/components/Dashboard";
import TaskBoard from "@/components/TaskBoard";
import NewMeeting from "@/components/NewMeeting";
import Review, { Suggestion } from "@/components/Review";
import { initialTasks, initialFollowUps, FollowUp, Task, Status } from "@/data/sampleData";
import { LayoutDashboard, KanbanSquare, CalendarPlus } from "lucide-react";

type Screen = "dashboard" | "new-meeting" | "review" | "board";

export default function App() {
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [followUps, setFollowUps] = useState<FollowUp[]>(initialFollowUps);

  const moveTask = (id: string, status: Status) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));

  const handleExtract = () => setScreen("review");

  const handleApproved = (approved: Suggestion[]) => {
    if (approved.length > 0) {
      const newTasks: Task[] = approved.map(({ id, ...rest }) => ({
        ...rest,
        status: "To Do" as const,
      }));
      const newFollowUps: FollowUp[] = approved.map((s) => ({
        id: `f-${s.id}`,
        item: s.title,
        person: s.owner,
        dueDate: s.dueDate,
      }));
      setTasks((prev) => [...newTasks, ...prev]);
      setFollowUps((prev) => [...newFollowUps, ...prev]);
    }
    setScreen("board");
  };

  const navItems: { key: Screen; label: string; icon: typeof LayoutDashboard }[] = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "new-meeting", label: "New Meeting", icon: CalendarPlus },
    { key: "board", label: "Task Board", icon: KanbanSquare },
  ];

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
