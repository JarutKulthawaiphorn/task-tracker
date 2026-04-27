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

## Refactors

### My Tasks page — data/props separation (feature/routes/refactor-my-tasks-page)

Refactored `app/my-tasks/page.tsx` to follow the same data pattern as the dashboard, then split the view into focused components.

**Page (`app/my-tasks/page.tsx`):** Server component. Imports `TASKS` and `PROJECTS` from `lib/data`, passes them as props to `MyTasksView`. Keeps only `AppShell` and static actions. CSS: `my-tasks.module.css` (groupByBtn only).

**Components under `components/my-tasks/`:**
- `my-tasks-view.tsx` — `'use client'` orchestrator; owns tab/selection/quick-add state; filters tasks; composes the three sub-components below.
- `task-tabs.tsx` — tab bar; exports `TabId` type and `TaskTabsProps`; no hooks. CSS: `task-tabs.module.css`.
- `task-filters.tsx` — filter button row (visual only); no props or hooks. CSS: `task-filters.module.css`.
- `task-table.tsx` — `'use client'`; full task table with collapsible `SectionHeader` and `TaskRow` private sub-components; resolves project via `findProject` helper; exports `TaskTableProps`. CSS: `task-table.module.css`.

### All other pages — data/props separation + component split (feature/routes/refactor-my-tasks-page)

Applied the same pattern to all remaining pages that imported data directly.

**Projects (`app/projects/`)**
- Page was already a server component but rendered inline — extracted to `components/projects/project-grid.tsx` (exports `ProjectGridProps`). `ProjectCard` is a private sub-component in the same file. CSS: `project-grid.module.css`.

**Project Board (`app/project-board/`)**
- Page → server component, passes `project: Project` and `tasks: Task[]`.
- `components/project-board/project-board-view.tsx` — `'use client'` orchestrator; manages view toggle + task selection; computes `columns` before passing to `BoardView`.
- `components/project-board/board-toolbar.tsx` — breadcrumb + filters + view toggle; exports `ViewId` type and `BoardToolbarProps`. CSS: `board-toolbar.module.css`.
- `components/project-board/board-view.tsx` — `'use client'`; kanban columns; `KanbanCard` as private sub-component; exports `BoardColumn` type. CSS: `board-view.module.css`.
- `components/project-board/list-view.tsx` — `'use client'`; flat task table; `ListRow` as private sub-component; exports `ListViewProps`. CSS: `list-view.module.css`.
- Calendar placeholder stays inline in view. CSS: `project-board-view.module.css`.

**Search (`app/search/`)**
- Page → server component, passes `tasks: Task[]` and `projects: Project[]`.
- `components/search/search-view.tsx` — `'use client'` orchestrator; manages query/filter/selection state; computes grouped results.
- `components/search/search-bar.tsx` — search input + clear button; exports `SearchBarProps`. CSS: `search-bar.module.css`.
- `components/search/search-filters.tsx` — status filter chips; exports `FilterId` type and `SearchFiltersProps`. CSS: `search-filters.module.css`.
- `components/search/search-results.tsx` — grouped results + both empty states; exports `GroupedResult` and `SearchResultsProps`. CSS: `search-results.module.css`.

**Workspace Settings (`app/workspace-settings/`)**
- Page → server component, passes `users: User[]`.
- `components/workspace-settings/workspace-settings-view.tsx` — `'use client'` orchestrator; manages active tab.
- `components/workspace-settings/settings-nav.tsx` — vertical tab nav; exports `WorkspaceTabId` type and `SettingsNavProps`. CSS: `settings-nav.module.css`.
- `components/workspace-settings/general-tab.tsx` — `'use client'`; workspace name/URL form with local state. CSS: `general-tab.module.css`.
- `components/workspace-settings/members-tab.tsx` — members table + pending invites; receives `users: User[]` as props; exports `MembersTabProps`. CSS: `members-tab.module.css`.
- `components/workspace-settings/billing-tab.tsx` — billing plan card; no props. CSS: `billing-tab.module.css`.

---

## Database Schema (feature/implement-database)

Added all data models to `prisma/schema.prisma` based on the requirements spec.

**Enums:**
- `TaskStatus` — `todo | in_progress | done | archived`
- `TaskPriority` — `low | medium | high | urgent`

**Models:**

| Model | Key fields |
|---|---|
| `User` | id (UUID), name, email (unique), passwordHash, avatarUrl?, createdAt |
| `Project` | id, name, description?, ownerId (→User), color?, archivedAt?, createdAt |
| `Task` | id, title, description?, status, priority, dueDate?, projectId (→Project), creatorId (→User), parentTaskId (→Task?), position (float), createdAt, updatedAt |
| `TaskAssignee` | composite PK (taskId + userId), assignedAt — supports multiple assignees per task |
| `Label` | id, name, color, projectId (→Project) |
| `TaskLabel` | composite PK (taskId + labelId) — many-to-many join table |
| `Comment` | id, taskId (→Task), authorId (→User), body, createdAt, editedAt? |
| `ActivityLog` | id, taskId (→Task), actorId (→User), action (string), metadata (JSON), createdAt |

**Next step:** Set `DATABASE_URL` in `.env`, then run `npx prisma migrate dev --name init`.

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
