export type Status = "To Do" | "In Progress" | "Stuck" | "Done";
export type Priority = "Low" | "Medium" | "High";

export type Task = {
  id: string;
  title: string;
  owner: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  type: string;
  status: Status;
};

export type FollowUp = {
  id: string;
  item: string;
  person: string;
  dueDate: string;
};

export const STATUSES: Status[] = ["To Do", "In Progress", "Stuck", "Done"];

const today = new Date();
const iso = (offsetDays: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};

export type TaskRow = {
  id: string;
  title: string;
  owner: string;
  due_date: string | null;
  priority: Priority;
  type: string;
  status: Status;
};

export const fromRow = (r: TaskRow): Task => ({
  id: r.id,
  title: r.title,
  owner: r.owner,
  dueDate: r.due_date ?? "",
  priority: r.priority,
  type: r.type,
  status: r.status,
});

export const initialTasks: Task[] = [
  { id: "t1", title: "Draft Q1 project charter", owner: "Sarah Chen", dueDate: iso(2), priority: "High", type: "Planning", status: "To Do" },
  { id: "t2", title: "Collect vendor quotes for office migration", owner: "Miguel Torres", dueDate: iso(5), priority: "Medium", type: "Procurement", status: "To Do" },
  { id: "t3", title: "Update onboarding checklist", owner: "Priya Patel", dueDate: iso(9), priority: "Low", type: "HR", status: "To Do" },
  { id: "t4", title: "Design new landing page mockups", owner: "Jake Wilson", dueDate: iso(3), priority: "High", type: "Design", status: "In Progress" },
  { id: "t5", title: "Migrate customer data to new CRM", owner: "Sarah Chen", dueDate: iso(7), priority: "High", type: "Data", status: "In Progress" },
  { id: "t6", title: "Write sprint retrospective summary", owner: "Priya Patel", dueDate: iso(4), priority: "Medium", type: "Docs", status: "In Progress" },
  { id: "t7", title: "Resolve billing API integration errors", owner: "Miguel Torres", dueDate: iso(-1), priority: "High", type: "Engineering", status: "Stuck" },
  { id: "t8", title: "Get legal sign-off on vendor contract", owner: "Jake Wilson", dueDate: iso(-3), priority: "High", type: "Legal", status: "Stuck" },
  { id: "t9", title: "Set up team communication channels", owner: "Priya Patel", dueDate: iso(-5), priority: "Medium", type: "Ops", status: "Done" },
  { id: "t10", title: "Kickoff meeting with stakeholders", owner: "Sarah Chen", dueDate: iso(-2), priority: "High", type: "Planning", status: "Done" },
];

export const initialFollowUps: FollowUp[] = [
  { id: "f1", item: "Send revised budget to finance", person: "Sarah Chen", dueDate: iso(1) },
  { id: "f2", item: "Confirm venue for team offsite", person: "Jake Wilson", dueDate: iso(4) },
  { id: "f3", item: "Follow up with vendor on delayed shipment", person: "Miguel Torres", dueDate: iso(6) },
  { id: "f4", item: "Share onboarding feedback with HR", person: "Priya Patel", dueDate: iso(8) },
];

export const statusStyles: Record<Status, { header: string; card: string; badge: string; dot: string }> = {
  "To Do": { header: "bg-slate-400", card: "border-slate-300", badge: "bg-slate-100 text-slate-700", dot: "bg-slate-400" },
  "In Progress": { header: "bg-blue-500", card: "border-blue-300", badge: "bg-blue-100 text-blue-700", dot: "bg-blue-500" },
  Stuck: { header: "bg-red-500", card: "border-red-300", badge: "bg-red-100 text-red-700", dot: "bg-red-500" },
  Done: { header: "bg-green-500", card: "border-green-300", badge: "bg-green-100 text-green-700", dot: "bg-green-500" },
};

export const priorityStyles: Record<Priority, string> = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-amber-100 text-amber-700",
  High: "bg-rose-100 text-rose-700",
};
