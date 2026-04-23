import { TASKS } from "@/lib/data";
import type { StatCardType, RecentActivityType } from "@/types";

const open = TASKS.filter((t) => t.status !== "done").length;
const overdue = TASKS.filter((t) => t.overdue).length;
const done = TASKS.filter((t) => t.status === "done").length;

export const StatCardData: StatCardType[] = [
  { label: "Open tasks", value: open, color: "var(--primary)", sub: "" },
  { label: "Overdue", value: overdue, color: "var(--danger)", sub: "need attention", },
  { label: "Completed this week", value: done, color: "var(--success)", sub: "great progress!", },
  { label: "Due today", value: 2, color: "var(--warn)", sub: "Apr 21" },
];

export const RecentActivityData: RecentActivityType[] = [
  { userId: 'u2', action: 'completed "Color tokens"',        time: '2h ago' },
  { userId: 'u3', action: 'commented on "Onboarding copy"',  time: '3h ago' },
  { userId: 'u1', action: 'created "Fix nav bug"',           time: '4h ago' },
  { userId: 'u4', action: 'joined Marketing Site',           time: '1d ago' },
];
