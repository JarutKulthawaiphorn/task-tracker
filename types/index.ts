export type TaskStatus = "todo" | "in_progress" | "done" | "archived";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
// Single-user app: every user is the "owner" of their own workspace.
export type UserRole = "owner";

// Basic user shape used in assignee lists and avatars
export interface UserBasic {
  id: string;
  name: string;
  avatarUrl: string | null;
}

// Full user shape used in workspace settings (includes display-only fields)
export interface User {
  id: string;
  name: string;
  initials: string;
  color: string;
  email: string;
  role: UserRole;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  description: string;
  taskCount: number;
  doneCount: number;
  members: string[];
}

export interface Subtask {
  id: string;
  text: string;
  done: boolean;
}

export interface Comment {
  id: string;
  user: string;
  text: string;
  time: string;
}

export interface ActivityEntry {
  user: string;
  action: string;
  time: string;
}

// Lightweight task shape used by list/table views.
// Heavy fields (full subtask list, comments, activity log) are fetched on demand
// for the detail panel via getTaskDetail / loadTaskDetailAction.
export interface Task {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  dueDateInput: string;
  project: string;
  assignees: UserBasic[];
  overdue: boolean;
  description: string;
  subtaskTotal: number;
  subtaskDone: number;
}

// Full task shape used by the detail panel.
export interface TaskDetail extends Task {
  subtasks: Subtask[];
  comments: Comment[];
  activity: ActivityEntry[];
}

export interface StatCardType {
  label: string;
  value: number;
  color: string;
  sub: string;
}

export interface RecentActivityType {
  userId: string;
  userName: string;
  userAvatarUrl: string | null;
  action: string;
  taskTitle: string;
  time: string;
}
