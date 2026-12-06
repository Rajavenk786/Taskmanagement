import { Task, FollowUp, STATUSES, statusStyles, priorityStyles } from "@/data/sampleData";
import { AlertTriangle, CalendarClock, ArrowRight } from "lucide-react";

type Props = {
  tasks: Task[];
  followUps: FollowUp[];
  onGoToBoard: () => void;
};

const startOfToday = () => new Date(new Date().toDateString());

const isOverdue = (t: Task) => new Date(t.dueDate) < startOfToday() && t.status !== "Done";
const isDueSoon = (t: Task) => {
  const due = new Date(t.dueDate).getTime();
  const now = startOfToday().getTime();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  return t.status !== "Done" && due >= now && due <= now + sevenDays;
};

export default function Dashboard({ tasks, followUps, onGoToBoard }: Props) {
  const dueSoon = tasks.filter(isDueSoon);
  const atRisk = tasks.filter((t) => isOverdue(t) || t.status === "Stuck");

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STATUSES.map((status) => (
          <div key={status} className="rounded-xl shadow-sm overflow-hidden bg-white">
            <div className={`${statusStyles[status].header} px-4 py-2.5 flex items-center justify-between`}>
              <p className="text-sm font-semibold text-white">{status}</p>
            </div>
            <div className="p-4">
              <p className="text-3xl font-bold text-slate-800">{tasks.filter((t) => t.status === status).length}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100">
            <CalendarClock size={16} className="text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-700">Due in the next 7 days</h2>
            <span className="ml-auto text-xs font-medium bg-blue-50 text-blue-700 rounded-full px-2 py-0.5">
              {dueSoon.length}
            </span>
          </div>
          <ul className="divide-y divide-slate-100">
            {dueSoon.length === 0 && <li className="px-4 py-6 text-sm text-slate-400 text-center">Nothing due this week.</li>}
            {dueSoon.map((t) => (
              <li key={t.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-800">{t.title}</p>
                  <p className="text-xs text-slate-500">{t.owner}</p>
                </div>
                <span className={`text-[11px] font-medium rounded-full px-2 py-0.5 shrink-0 ${priorityStyles[t.priority]}`}>
                  {t.dueDate}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100">
            <AlertTriangle size={16} className="text-red-600" />
            <h2 className="text-sm font-semibold text-slate-700">At risk</h2>
            <span className="ml-auto text-xs font-medium bg-red-50 text-red-700 rounded-full px-2 py-0.5">
              {atRisk.length}
            </span>
          </div>
          <ul className="divide-y divide-slate-100">
            {atRisk.length === 0 && <li className="px-4 py-6 text-sm text-slate-400 text-center">No at-risk tasks.</li>}
            {atRisk.map((t) => (
              <li key={t.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-800">{t.title}</p>
                  <p className="text-xs text-slate-500">{t.owner}</p>
                </div>
                <span className="text-[11px] font-medium rounded-full px-2 py-0.5 bg-red-100 text-red-700 shrink-0">
                  {t.status === "Stuck" && isOverdue(t) ? "Stuck · Overdue" : t.status === "Stuck" ? "Stuck" : "Overdue"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">Follow-ups</h2>
          <button
            onClick={onGoToBoard}
            className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            Go to Task Board <ArrowRight size={14} />
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
              <th className="px-4 py-2 font-medium">Item</th>
              <th className="px-4 py-2 font-medium">Person responsible</th>
              <th className="px-4 py-2 font-medium">Due date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {followUps.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50">
                <td className="px-4 py-2.5 text-slate-800">{f.item}</td>
                <td className="px-4 py-2.5 text-slate-600">{f.person}</td>
                <td className="px-4 py-2.5 text-slate-600">{f.dueDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
