import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import type { Task, TaskDetail, Project, User, StatCardType, RecentActivityType, UserBasic } from "@/types";

// ─── Auth ─────────────────────────────────────────────────────────────────────

// Returns the logged-in user's ID, or redirects to /login
export async function requireAuth(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

// ─── Formatters ───────────────────────────────────────────────────────────────

// Format a Date to "Apr 22" style
export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Format a Date for <input type="date">, e.g. "2026-05-03"
export function formatDateInput(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// Format a Date to relative time: "2h ago", "3d ago"
export function formatRelative(date: Date): string {
  const diff = Date.now() - date.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// Generate two-letter initials from a full name
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// Pick a consistent color based on the name string
const PALETTE = ["#5B5BD6", "#16A34A", "#D97706", "#DC2626", "#7C3AED", "#0891B2", "#BE185D"];
export function nameToColor(name: string): string {
  let hash = 0;
  for (const c of name) hash = c.charCodeAt(0) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

// ─── Transformers ─────────────────────────────────────────────────────────────

// Shared scalar columns + assignees included in both list and detail rows.
type RawTaskBase = {
  id: string;
  title: string;
  description: string | null;
  status: Task["status"];
  priority: Task["priority"];
  dueDate: Date | null;
  projectId: string;
  assignees: { user: { id: string; name: string; avatarUrl: string | null } }[];
};

// List-row shape: subtasks include only `status` so we can derive total/done counts.
type RawListTask = RawTaskBase & {
  subtasks: { status: string }[];
};

// Detail shape: full subtask rows plus comments and activity log.
type RawDetailTask = RawTaskBase & {
  subtasks: { id: string; title: string; status: string }[];
  comments: { id: string; authorId: string; body: string; createdAt: Date }[];
  activityLogs: { actorId: string; action: string; createdAt: Date }[];
};

function buildTaskBase(
  t: RawTaskBase,
  subtaskTotal: number,
  subtaskDone: number
): Task {
  const now = new Date();
  const overdueCutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  return {
    id: t.id,
    title: t.title,
    priority: t.priority,
    status: t.status,
    dueDate: t.dueDate ? formatDate(t.dueDate) : "—",
    dueDateInput: t.dueDate ? formatDateInput(t.dueDate) : "",
    project: t.projectId,
    assignees: t.assignees.map((a) => ({
      id: a.user.id,
      name: a.user.name,
      avatarUrl: a.user.avatarUrl,
    })),
    overdue: t.dueDate != null && t.dueDate < overdueCutoff && t.status !== "done" && t.status !== "archived",
    description: t.description ?? "",
    subtaskTotal,
    subtaskDone,
  };
}

function toTask(t: RawListTask): Task {
  const subtaskDone = t.subtasks.filter((s) => s.status === "done").length;
  return buildTaskBase(t, t.subtasks.length, subtaskDone);
}

function toTaskDetail(t: RawDetailTask): TaskDetail {
  const subtaskDone = t.subtasks.filter((s) => s.status === "done").length;
  return {
    ...buildTaskBase(t, t.subtasks.length, subtaskDone),
    subtasks: t.subtasks.map((s) => ({
      id: s.id,
      text: s.title,
      done: s.status === "done",
    })),
    comments: t.comments.map((c) => ({
      id: c.id,
      user: c.authorId,
      text: c.body,
      time: formatRelative(c.createdAt),
    })),
    activity: t.activityLogs.map((a) => ({
      user: a.actorId,
      action: a.action,
      time: formatRelative(a.createdAt),
    })),
  };
}

type RawProject = {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  tasks: { status: string }[];
};

function toProject(p: RawProject): Project {
  return {
    id: p.id,
    name: p.name,
    color: p.color ?? "#5B5BD6",
    description: p.description ?? "",
    taskCount: p.tasks.length,
    doneCount: p.tasks.filter((t) => t.status === "done").length,
    members: [],
  };
}

// ─── Queries ──────────────────────────────────────────────────────────────────

// Lightweight include for list/table views: only what list rows render.
const TASK_LIST_INCLUDES = {
  assignees: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
  subtasks: { select: { status: true } },
};

// Heavy include for the task detail panel.
const TASK_DETAIL_INCLUDES = {
  assignees: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
  subtasks: { select: { id: true, title: true, status: true } },
  comments: { select: { id: true, authorId: true, body: true, createdAt: true }, orderBy: { createdAt: "asc" as const } },
  activityLogs: { select: { actorId: true, action: true, createdAt: true }, orderBy: { createdAt: "desc" as const } },
};

const PROJECT_INCLUDES = {
  tasks: { select: { status: true } },
};

// All tasks assigned to a user (for My Tasks page).
// We also require project ownership so this stays consistent with canAccessTask
// — otherwise an assignee could see tasks they cannot then update.
export async function getMyTasks(userId: string): Promise<Task[]> {
  const rows = await prisma.task.findMany({
    where: {
      assignees: { some: { userId } },
      project: { ownerId: userId },
    },
    include: TASK_LIST_INCLUDES,
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
  });
  return rows.map(toTask);
}

// Checks whether the current user owns a project.
export async function canAccessProject(projectId: string, userId: string): Promise<boolean> {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId },
    select: { id: true },
  });

  return project !== null;
}

// Checks whether the current user owns the project that contains a task.
export async function canAccessTask(taskId: string, userId: string): Promise<boolean> {
  const task = await prisma.task.findFirst({
    where: { id: taskId, project: { ownerId: userId } },
    select: { id: true },
  });

  return task !== null;
}

// All tasks for a specific project owned by the user.
export async function getProjectTasks(projectId: string, userId: string): Promise<Task[]> {
  const rows = await prisma.task.findMany({
    where: { projectId, parentTaskId: null, project: { ownerId: userId } },
    include: TASK_LIST_INCLUDES,
    orderBy: { position: "asc" },
  });
  return rows.map(toTask);
}

// All tasks visible to a user (for search).
// Capped at 200 rows so a user with thousands of tasks doesn't trigger a
// full table scan and ship a giant payload to the client. If we ever need
// real search, switch to a paginated / indexed text search.
export async function getSearchTasks(userId: string): Promise<Task[]> {
  const rows = await prisma.task.findMany({
    where: { project: { ownerId: userId } },
    include: TASK_LIST_INCLUDES,
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return rows.map(toTask);
}

// Projects owned by a user
export async function getProjects(userId: string): Promise<Project[]> {
  const rows = await prisma.project.findMany({
    where: { ownerId: userId },
    include: PROJECT_INCLUDES,
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toProject);
}

// Full task data for the detail panel — comments, activity, full subtask rows.
// Returns null when the task does not exist or is not in a project the user owns.
export async function getTaskDetail(taskId: string, userId: string): Promise<TaskDetail | null> {
  const row = await prisma.task.findFirst({
    where: { id: taskId, project: { ownerId: userId } },
    include: TASK_DETAIL_INCLUDES,
  });
  if (!row) return null;
  return toTaskDetail(row);
}

// Single project owned by a user (with tasks)
export async function getProjectForUser(id: string, userId: string): Promise<{ project: Project; tasks: Task[] } | null> {
  const row = await prisma.project.findFirst({
    where: { id, ownerId: userId },
    include: {
      tasks: {
        where: { parentTaskId: null },
        include: TASK_LIST_INCLUDES,
        orderBy: { position: "asc" },
      },
    },
  });
  if (!row) return null;
  return {
    project: toProject({ ...row, tasks: row.tasks.map((t) => ({ status: t.status })) }),
    tasks: row.tasks.map(toTask),
  };
}

// Dashboard stats for a user
export async function getDashboardStats(userId: string): Promise<StatCardType[]> {
  const now = new Date();
  const overdueCutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday.getTime() + 86400000);
  const startOfWeek = new Date(startOfToday.getTime() - 7 * 86400000);

  const [open, overdue, done, dueToday] = await Promise.all([
    prisma.task.count({ where: { status: { in: ["todo", "in_progress"] }, assignees: { some: { userId } } } }),
    prisma.task.count({ where: { status: { in: ["todo", "in_progress"] }, dueDate: { lt: overdueCutoff }, assignees: { some: { userId } } } }),
    prisma.task.count({ where: { status: "done", updatedAt: { gte: startOfWeek }, assignees: { some: { userId } } } }),
    prisma.task.count({ where: { dueDate: { gte: startOfToday, lt: endOfToday }, status: { in: ["todo", "in_progress"] }, assignees: { some: { userId } } } }),
  ]);

  return [
    { label: "Open tasks",           value: open,     color: "var(--primary)", sub: "" },
    { label: "Overdue",              value: overdue,  color: "var(--danger)",  sub: overdue > 0 ? "24h past due" : "" },
    { label: "Completed this week",  value: done,     color: "var(--success)", sub: done > 0 ? "great progress!" : "" },
    { label: "Due today",            value: dueToday, color: "var(--warn)",    sub: formatDate(startOfToday) },
  ];
}

// Recent activity logs for a user's projects.
// Read-only: pruning happens in lib/maintenance.ts on the cron schedule.
export async function getRecentActivity(userId: string): Promise<RecentActivityType[]> {
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const logs = await prisma.activityLog.findMany({
    where: {
      createdAt: { gte: cutoff },
      task: { project: { ownerId: userId } },
    },
    include: {
      task: { select: { title: true } },
      actor: { select: { id: true, name: true, avatarUrl: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  return logs.map((l) => ({
    userId: l.actor.id,
    userName: l.actor.name,
    userAvatarUrl: l.actor.avatarUrl,
    action: l.action,
    taskTitle: l.task.title,
    time: formatRelative(l.createdAt),
  }));
}

// Current solo workspace members. This app does not have a Workspace model yet.
export async function getWorkspaceUsers(userId: string): Promise<User[]> {
  const rows = await prisma.user.findMany({
    where: { id: userId },
    select: { id: true, name: true, email: true, avatarUrl: true },
    orderBy: { name: "asc" },
  });
  return rows.map((u) => ({
    id: u.id,
    name: u.name,
    initials: getInitials(u.name),
    color: nameToColor(u.name),
    email: u.email,
    role: "owner",
  }));
}

// UserBasic list (for passing to task detail panel)
export async function getUsersBasic(): Promise<UserBasic[]> {
  const rows = await prisma.user.findMany({
    select: { id: true, name: true, avatarUrl: true },
    orderBy: { name: "asc" },
  });
  return rows;
}

// Sidebar data: current user + their projects
export async function getSidebarData(userId: string) {
  const [user, projects] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true, avatarUrl: true },
    }),
    prisma.project.findMany({
      where: { ownerId: userId },
      select: { id: true, name: true, color: true, _count: { select: { tasks: true } } },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  return {
    user: user ?? { name: "Unknown", email: "", avatarUrl: null },
    projects: projects.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color ?? "#5B5BD6",
      taskCount: p._count.tasks,
    })),
  };
}
