import { useState } from "react";
import { Priority, priorityStyles } from "@/data/sampleData";
import { Check, X, CheckCheck } from "lucide-react";

export type Suggestion = Omit<Task, "status" | "id"> & { id: string };

const makeSuggestions = (meetingTitle: string): Suggestion[] => {
  const today = new Date();
  const iso = (offset: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };
  return [
    { id: "s1", title: "Share meeting summary with the team", owner: "Sarah Chen", dueDate: iso(2), priority: "Medium", type: "Docs" },
    { id: "s2", title: "Prepare updated timeline for review", owner: "Miguel Torres", dueDate: iso(4), priority: "High", type: "Planning" },
    { id: "s3", title: "Schedule follow-up with stakeholders", owner: "Jake Wilson", dueDate: iso(6), priority: "Medium", type: "Planning" },
    { id: "s4", title: "Document decisions and open questions", owner: "Priya Patel", dueDate: iso(3), priority: "Low", type: "Docs" },
  ];
};

type Props = {
  onDone: (approved: Suggestion[]) => void;
};

export default function Review({ onDone }: Props) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>(makeSuggestions);

  const update = (id: string, field: keyof Suggestion, value: string) =>
    setSuggestions((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));

  const reject = (id: string) => setSuggestions((prev) => prev.filter((s) => s.id !== id));

  const accept = (id: string) => {
    const accepted = suggestions.find((s) => s.id === id);
    if (!accepted) return;
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
    onDone([accepted]);
  };

  const approveAll = () => {
    onDone(suggestions);
  };

  if (suggestions.length === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-10 text-center">
          <p className="text-sm text-slate-500 mb-4">All suggestions have been handled.</p>
          <button
            onClick={() => onDone([])}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const inputCls = "w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-800">Review suggested tasks</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Edit each suggestion, then accept or reject it. Approved tasks go to the Task Board.
            </p>
          </div>
          <button
            onClick={approveAll}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors"
          >
            <CheckCheck size={16} /> Approve all
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="px-4 py-2 font-medium">Title</th>
                <th className="px-4 py-2 font-medium">Owner</th>
                <th className="px-4 py-2 font-medium">Due date</th>
                <th className="px-4 py-2 font-medium">Priority</th>
                <th className="px-4 py-2 font-medium">Type</th>
                <th className="px-4 py-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {suggestions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 min-w-[220px]">
                    <input value={s.title} onChange={(e) => update(s.id, "title", e.target.value)} className={inputCls} />
                  </td>
                  <td className="px-4 py-2.5 min-w-[130px]">
                    <input value={s.owner} onChange={(e) => update(s.id, "owner", e.target.value)} className={inputCls} />
                  </td>
                  <td className="px-4 py-2.5">
                    <input type="date" value={s.dueDate} onChange={(e) => update(s.id, "dueDate", e.target.value)} className={inputCls} />
                  </td>
                  <td className="px-4 py-2.5">
                    <select
                      value={s.priority}
                      onChange={(e) => update(s.id, "priority", e.target.value)}
                      className={`${inputCls} ${priorityStyles[s.priority as Priority] ?? ""}`}
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </td>
                  <td className="px-4 py-2.5 min-w-[120px]">
                    <input value={s.type} onChange={(e) => update(s.id, "type", e.target.value)} className={inputCls} />
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => accept(s.id)}
                        title="Accept"
                        className="flex items-center gap-1 rounded-md bg-green-100 text-green-700 px-2.5 py-1.5 text-xs font-medium hover:bg-green-200 transition-colors"
                      >
                        <Check size={14} /> Accept
                      </button>
                      <button
                        onClick={() => reject(s.id)}
                        title="Reject"
                        className="flex items-center gap-1 rounded-md bg-red-100 text-red-700 px-2.5 py-1.5 text-xs font-medium hover:bg-red-200 transition-colors"
                      >
                        <X size={14} /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
