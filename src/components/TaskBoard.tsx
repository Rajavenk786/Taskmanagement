import { Task, Status, statusStyles, priorityStyles, STATUSES } from "@/data/sampleData";
import { CalendarDays, User } from "lucide-react";

type Props = {
  tasks: Task[];
  onMoveTask: (id: string, status: Status) => void;
};

const isOverdue = (task: Task) => new Date(task.dueDate) < new Date(new Date().toDateString()) && task.status !== "Done";

export default function TaskBoard({ tasks, onMoveTask }: Props) {
  const handleDrop = (e: React.DragEvent, status: Status) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (id) onMoveTask(id, status);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
      {STATUSES.map((status) => {
        const columnTasks = tasks.filter((t) => t.status === status);
        const styles = statusStyles[status];
        return (
          <div
            key={status}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, status)}
            className="bg-slate-50 rounded-xl border border-slate-200 flex flex-col min-h-[420px]"
          >
            <div className={`${styles.header} rounded-t-xl px-4 py-3 flex items-center justify-between`}>
              <h2 className="text-sm font-semibold text-white">{status}</h2>
              <span className="text-xs font-medium bg-white/20 text-white rounded-full px-2 py-0.5">
                {columnTasks.length}
              </span>
            </div>
            <div className="p-3 space-y-3 flex-1">
              {columnTasks.map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}
                  className={`bg-white rounded-lg border ${styles.card} border-l-4 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing p-3`}
                >
                  <p className="text-sm font-medium text-slate-800 mb-2">{task.title}</p>
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    <span className={`text-[11px] font-medium rounded-full px-2 py-0.5 ${styles.badge}`}>{task.type}</span>
                    <span className={`text-[11px] font-medium rounded-full px-2 py-0.5 ${priorityStyles[task.priority]}`}>
                      {task.priority}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <User size={12} /> {task.owner}
                    </span>
                    <span className={`flex items-center gap-1 ${isOverdue(task) ? "text-red-600 font-medium" : ""}`}>
                      <CalendarDays size={12} /> {task.dueDate}
                    </span>
                  </div>
                </div>
              ))}
              {columnTasks.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-8">Drop tasks here</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
