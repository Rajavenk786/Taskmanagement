import { useEffect, useState } from "react";
import { Priority, priorityStyles } from "@/data/sampleData";
import { Check, X, CheckCheck, Loader2, AlertTriangle } from "lucide-react";

export type Suggestion = {
  id: string;
  title: string;
  description: string;
  owner: string;
  dueDate: string;
  priority: Priority;
  type: string;
};

type Props = {
  loading: boolean;
  error: string | null;
  suggestions: Suggestion[];
  meetingSummary: string;
  onRetry: () => void;
  onDone: (approved: Suggestion[]) => void;
};

export default function Review({ loading, error, suggestions: initial, meetingSummary, onRetry, onDone }: Props) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>(initial);

  useEffect(() => {
    setSuggestions(initial);
  }, [initial]);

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

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <Loader2 size={28} className="animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-sm font-medium text-slate-700">Extracting…</p>
          <p className="text-xs text-slate-500 mt-1">Reading your notes and pulling out the action items.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <AlertTriangle size={28} className="text-red-500 mx-auto mb-4" />
          <p className="text-sm font-medium text-slate-800 mb-1">Extraction failed</p>
          <p className="text-sm text-slate-500 mb-5">{error}</p>
          <button
            onClick={onRetry}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (suggestions.length === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-10 text-center">
          {meetingSummary && <p className="text-sm text-slate-600 mb-4">{meetingSummary}</p>}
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
            {meetingSummary && <p className="text-xs text-slate-400 mt-1.5">{meetingSummary}</p>}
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
