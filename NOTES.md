# Task Tracker — Build Notes

## What Was Built

Full UI implementation of the **Taskr** task management app based on the design handoff in `design_handoff_task_tracker/`.

---

## Pages Created

| Route | File | Description |
|---|---|---|
| `/` | `app/page.tsx` | Redirects to `/login` |
| `/login` | `app/login/page.tsx` | Login form + Google OAuth button |
| `/register` | `app/register/page.tsx` | Registration form |
| `/forgot-password` | `app/forgot-password/page.tsx` | Email reset + success state |
| `/dashboard` | `app/dashboard/page.tsx` | Stats, task table, projects, activity |
| `/my-tasks` | `app/my-tasks/page.tsx` | Tabbed task table with collapsible sections |
| `/inbox` | `app/inbox/page.tsx` | Re-exports My Tasks page |
| `/projects` | `app/projects/page.tsx` | Project card grid |
| `/project-board` | `app/project-board/page.tsx` | Kanban board + list view toggle |
| `/search` | `app/search/page.tsx` | Full-width search + filter chips + grouped results |
| `/profile-settings` | `app/profile-settings/page.tsx` | Profile, Password, Notifications tabs |
| `/workspace-settings` | `app/workspace-settings/page.tsx` | General, Members, Billing tabs |

---

## Components Created

| File | Description |
|---|---|
| `components/icon.tsx` | SVG icon renderer using Heroicons-style paths |
| `components/avatar.tsx` | Initials-based colored circle avatar |
| `components/priority-badge.tsx` | Priority label badge or dot indicator |
| `components/status-badge.tsx` | Status pill badge |
| `components/btn.tsx` | Button with `primary / secondary / ghost / danger` variants |
| `components/input-field.tsx` | Text input with optional leading icon |
| `components/sidebar.tsx` | Dark fixed sidebar with nav, projects list, user row |
| `components/topbar.tsx` | Page topbar with title, search, bell, actions |
| `components/app-shell.tsx` | Authenticated shell (sidebar + topbar + content) |
| `components/task-detail-panel.tsx` | Slide-out right panel with subtasks, comments, activity |

---

## Supporting Files

| File | Description |
|---|---|
| `app/globals.css` | CSS design tokens (colors, radius, shadows, font sizes) |
| `app/layout.tsx` | Root layout with Plus Jakarta Sans font |
| `types/index.ts` | TypeScript types: User, Project, Task, Subtask, Comment, etc. |
| `lib/data.ts` | Mock data: USERS, PROJECTS, TASKS |

---

## Design Tokens

All design tokens live as CSS custom properties in `globals.css` (e.g. `--primary`, `--surface`, `--border`, `--shadow-md`). Components reference these via `var(--token-name)`.

---

## Styling Convention

- **`globals.css`** — design tokens and base reset
- **`[component].module.css`** — component-specific styles
- **Tailwind** — used for utility layout classes where applied
- All colors come from CSS variables, not hardcoded hex values in components

---

## What Still Needs Wiring Up (Future)

- Real authentication (NextAuth session instead of mock redirect)
- Database integration via Prisma (replace `lib/data.ts` mock data)
- Task CRUD API routes (`app/api/tasks/`)
- Optimistic UI updates on task status changes
- Drag-and-drop on the Kanban board (`@dnd-kit/core`)
- Real search with DB query
- File upload for profile photos
- Email notification sending
