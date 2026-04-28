import type { User, Project, Task, UserBasic } from '@/types';

export const USERS: User[] = [
  { id: 'u1', name: 'Alex Kim',    initials: 'AK', color: '#5B5BD6', email: 'alex@taskr.io',   role: 'Admin'  },
  { id: 'u2', name: 'Sarah Chen',  initials: 'SC', color: '#16A34A', email: 'sarah@taskr.io',  role: 'Member' },
  { id: 'u3', name: 'Marcus Lee',  initials: 'ML', color: '#D97706', email: 'marcus@taskr.io', role: 'Member' },
  { id: 'u4', name: 'Priya Patel', initials: 'PP', color: '#DC2626', email: 'priya@taskr.io',  role: 'Viewer' },
];

export const PROJECTS: Project[] = [
  { id: 'p1', name: 'Design System',  color: '#5B5BD6', description: 'Component library and design tokens',  taskCount: 12, doneCount: 5, members: ['u1','u2','u4'] },
  { id: 'p2', name: 'Mobile App',     color: '#16A34A', description: 'iOS & Android redesign for v3.0',      taskCount: 8,  doneCount: 3, members: ['u1','u2','u3'] },
  { id: 'p3', name: 'Marketing Site', color: '#D97706', description: 'Website refresh for Q2 launch',        taskCount: 5,  doneCount: 4, members: ['u3','u4']       },
];

// Converts a mock user ID into the lightweight user shape used by task assignees.
function toBasicUser(userId: string): UserBasic {
  const user = USERS.find((item) => item.id === userId);

  return {
    id: userId,
    name: user?.name ?? 'Unknown user',
    avatarUrl: null,
  };
}

export const TASKS: Task[] = [
  {
    id: 't1', title: 'Finalize design system tokens', priority: 'urgent', status: 'in_progress',
    dueDate: 'Apr 22', project: 'p1', assignees: [toBasicUser('u1'), toBasicUser('u2')], overdue: false,
    description: 'Define all color, spacing, and typography tokens in a central config file. Ensure dark mode variants are covered and exported as CSS custom properties.',
    subtasks: [
      { text: 'Color tokens', done: true },
      { text: 'Spacing scale', done: true },
      { text: 'Typography tokens', done: false },
      { text: 'Dark mode audit', done: false },
    ],
    comments: [
      { user: 'u2', text: 'Color tokens are done — merged in #312. Spacing next.', time: '2h ago' },
      { user: 'u1', text: "Dark mode audit needs a separate pass, I'll pick it up tomorrow.", time: '1h ago' },
    ],
    activity: [
      { user: 'u1', action: 'created this task', time: 'Apr 19' },
      { user: 'u2', action: 'changed status to In Progress', time: 'Apr 20' },
      { user: 'u1', action: 'assigned Sarah Chen', time: 'Apr 20' },
    ],
  },
  {
    id: 't2', title: 'Review PR #204 — Nav refactor', priority: 'high', status: 'todo',
    dueDate: 'Apr 21', project: 'p2', assignees: [toBasicUser('u1')], overdue: true,
    description: 'Navigation component refactor. Check for accessibility, test on all breakpoints, ensure no regressions on existing routes.',
    subtasks: [], comments: [],
    activity: [{ user: 'u3', action: 'created this task', time: 'Apr 18' }],
  },
  {
    id: 't3', title: 'Write onboarding copy', priority: 'medium', status: 'todo',
    dueDate: 'Apr 25', project: 'p3', assignees: [toBasicUser('u1'), toBasicUser('u3')], overdue: false,
    description: 'Draft copy for all onboarding screens. Tone: friendly, concise, action-oriented. Max 2 sentences per screen.',
    subtasks: [
      { text: 'Welcome screen', done: false },
      { text: 'Feature highlights (3 slides)', done: false },
      { text: 'Profile setup prompt', done: false },
    ],
    comments: [{ user: 'u3', text: 'Do we have brand voice guidelines I should follow?', time: '3h ago' }],
    activity: [{ user: 'u4', action: 'created this task', time: 'Apr 20' }],
  },
  {
    id: 't4', title: 'Set up CI pipeline', priority: 'high', status: 'in_progress',
    dueDate: 'Apr 24', project: 'p2', assignees: [toBasicUser('u3')], overdue: false,
    description: 'Configure GitHub Actions for automated testing and deployment to staging on every PR merge.',
    subtasks: [
      { text: 'Install dependencies step', done: true },
      { text: 'Run test suite', done: false },
      { text: 'Deploy to staging', done: false },
    ],
    comments: [],
    activity: [{ user: 'u3', action: 'created this task', time: 'Apr 19' }],
  },
  {
    id: 't5', title: 'Fix navigation bug on mobile', priority: 'urgent', status: 'todo',
    dueDate: 'Apr 22', project: 'p2', assignees: [toBasicUser('u2')], overdue: false,
    description: 'Hamburger menu not closing after link click on iOS Safari 16. Reproducible on iPhone 13.',
    subtasks: [], comments: [],
    activity: [{ user: 'u2', action: 'created this task', time: 'Apr 21' }],
  },
  {
    id: 't6', title: 'Update changelog', priority: 'low', status: 'done',
    dueDate: 'Apr 18', project: 'p1', assignees: [toBasicUser('u1')], overdue: false,
    description: '', subtasks: [], comments: [], activity: [],
  },
  {
    id: 't7', title: 'Stakeholder sync notes', priority: 'medium', status: 'done',
    dueDate: 'Apr 19', project: 'p3', assignees: [toBasicUser('u4')], overdue: false,
    description: '', subtasks: [], comments: [], activity: [],
  },
];

export function GetUserData(userId: string) {
  return USERS.find((u) => u.id === userId);
}

export function GetProjectData(projectId: string) {
  return PROJECTS.find((p) => p.id === projectId);
}
