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

## API Routes (feature/api-routes)

All routes require a valid NextAuth session (JWT). Unauthenticated requests return `401`.

### Auth

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Create a new user account |
| GET/POST | `/api/auth/[...nextauth]` | NextAuth sign-in / sign-out / session |

### Projects

| Method | Route | Description |
|---|---|---|
| GET | `/api/projects` | List projects owned by current user |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/[id]` | Get project with tasks and labels |
| PATCH | `/api/projects/[id]` | Update project name/description/color (owner only) |
| DELETE | `/api/projects/[id]` | Delete project (owner only) |
| GET | `/api/projects/[id]/labels` | List labels for a project |
| POST | `/api/projects/[id]/labels` | Create a label in a project |

### Tasks

| Method | Route | Description |
|---|---|---|
| GET | `/api/tasks` | List tasks; filter by `projectId`, `status`, `priority`, `assigneeId` |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/[id]` | Get task with subtasks, assignees, labels, comments, activity |
| PATCH | `/api/tasks/[id]` | Update task fields |
| DELETE | `/api/tasks/[id]` | Delete task (creator only) |
| GET | `/api/tasks/[id]/assignees` | List task assignees |
| POST | `/api/tasks/[id]/assignees` | Add an assignee (`{ userId }`) |
| DELETE | `/api/tasks/[id]/assignees/[userId]` | Remove an assignee |
| GET | `/api/tasks/[id]/comments` | List comments |
| POST | `/api/tasks/[id]/comments` | Add a comment (`{ body }`) |
| PATCH | `/api/tasks/[id]/comments/[commentId]` | Edit a comment (author only) |
| DELETE | `/api/tasks/[id]/comments/[commentId]` | Delete a comment (author only) |
| GET | `/api/tasks/[id]/labels` | List labels on a task |
| POST | `/api/tasks/[id]/labels` | Attach a label (`{ labelId }`) |
| DELETE | `/api/tasks/[id]/labels` | Detach a label (`{ labelId }` in body) |

### Labels

| Method | Route | Description |
|---|---|---|
| PATCH | `/api/labels/[id]` | Update label name/color |
| DELETE | `/api/labels/[id]` | Delete a label |

### Users

| Method | Route | Description |
|---|---|---|
| GET | `/api/users` | List all users (for assignee picker) |
| GET | `/api/users/me` | Get current user profile |
| PATCH | `/api/users/me` | Update name or avatarUrl |

### Dashboard

| Method | Route | Description |
|---|---|---|
| GET | `/api/dashboard` | Stats (open, overdue, done this week, due today) + recent activity |

### New supporting files

| File | Description |
|---|---|
| `lib/password.ts` | `hashPassword` / `verifyPassword` using Node.js `crypto` (no extra packages) |
| `lib/auth.ts` | NextAuth v5 config — Credentials provider + JWT session |

---

## What Still Needs Wiring Up (Future)

- Connect UI pages to real API routes (replace `lib/data.ts` mock data calls with `fetch`)
- Optimistic UI updates on task status changes
- Drag-and-drop on the Kanban board (`@dnd-kit/core`)
- Real search with DB query via `/api/tasks`
- File upload for profile photos
- Email notification sending
- Add `NEXTAUTH_SECRET` to `.env` for NextAuth to work

---

## Register Page Fixes

- Updated `app/register/page.tsx` to use a real form submit handler.
- Trimmed name and email input before validation and API calls.
- Changed credentials sign-in to `redirect: false` so errors can be read safely before routing to `/dashboard`.
- Connected register labels to inputs with `htmlFor` and `id`.
- Added small prop support in `components/input-field.tsx` and `components/btn.tsx` for accessible inputs and external button styling.

## Register Page Server Action Upgrade

- Replaced the client-side register `fetch` flow with `useActionState` and `app/register/actions.ts`.
- Added `lib/register-user.ts` so the Server Action and `/api/auth/register` share the same user creation logic.
- The register form now submits through a form `action`, uses React pending state, and signs in on the server after the account is created.

## Agent Rules Update

- Rewrote `AGENTS.md` with stronger fullstack rules for Next.js server/client boundaries, Server Actions, API validation, Prisma, auth, environment variables, styling, and checks.
- Cleaned broken display characters by using plain ASCII punctuation.

## Project Health Fixes

- Fixed the login form TypeScript error by using `redirect: false` with credentials sign-in and routing manually after success.
- Updated mock task assignees in `lib/data.ts` to match the current `UserBasic[]` task type.
- Added shared project/task access helpers in `lib/queries.ts`.
- Scoped project board and search page data to the current user.
- Hardened task, project, label, comment, and assignee API routes so logged-in users can only access data inside their own projects.
- Removed the remaining ESLint warning and verified the project now passes lint and TypeScript checks.

## Login Page Server Action Upgrade

- Refactored `app/login/page.tsx` to use `useActionState`, matching the register form pattern.
- Added `app/login/actions.ts` so credentials sign-in runs through a Server Action.
- Removed local login form input state and manual client-side credential redirect handling.

## Agent Rules Cleanup And Naming Refactor

- Rewrote `AGENTS.md`:
  - Updated tech stack to match real `package.json` (Next.js 16, React 19, Prisma 7, NextAuth v5, Tailwind 4) and noted local Postgres runs in Docker.
  - Documented the NextAuth route handler location (`app/api/auth/[...nextauth]/route.ts`).
  - Marked `lib/generated/` as read-only (Prisma output).
  - Clarified what belongs in `types/` vs colocated with components.
  - Dropped the contradictory "always comment exports" rule; kept "no obvious comments" only.
  - Removed the PascalCase exception for Server Actions — non-component functions are camelCase.
  - Tightened the Tailwind vs CSS Modules split.
  - Specified `useActionState` is imported from `react`.
  - Added rules for Server Action error handling and Prisma migrations (`migrate dev`, never `migrate reset`).
  - Collapsed duplicated secrets bullets into one section.
  - Added a "Definition of Done" section consolidating checks/notes requirements.
- Renamed Server Actions and helper to camelCase:
  - `LoginAction` -> `loginAction` (`app/login/actions.ts`, `app/login/page.tsx`)
  - `RegisterAction` -> `registerAction` (`app/register/actions.ts`, `app/register/page.tsx`)
  - `RegisterUser` -> `registerUser` (`lib/register-user.ts`, `app/register/actions.ts`, `app/api/auth/register/route.ts`)
- Removed unused dependencies `@supabase/ssr` and `@supabase/supabase-js` via `npm uninstall`.
- Checks: `npx tsc --noEmit` passed. `eslint` on the changed files passed.

## Profile Logout Button

- Added a logout button to the Profile settings page under a new "Account session" section.
- The button calls NextAuth `signOut` from the client and redirects back to `/login`.
- Added a disabled/loading state while logout is in progress.

## Login Page Session Redirect

- Split the login page into a Server Component page and a Client Component login form.
- The `/login` page now checks the current NextAuth session on the server.
- Logged-in users are redirected to `/dashboard` instead of seeing the login form again.

## Register Page Session Redirect

- Split the register page into a Server Component page and a Client Component register form.
- The `/register` page now checks the current NextAuth session on the server.
- Logged-in users are redirected to `/dashboard` instead of seeing the register form again.

## Password Peek Toggle + Lucide Icons + Banner UX (Plan 1 polish)

- Added `showPeek` opt-in prop to `components/input-field.tsx`. When `true` and `type="password"`, renders an eye / eye-off button on the right that toggles the input between `password` and `text`. Backward-compatible — existing usages without `showPeek` are unchanged.
- Applied `showPeek` to all password fields: profile-settings (set + change forms, 5 inputs), login form, register form.
- Fixed stale rule on register form: bumped `minLength` from 8 to 12, updated placeholder, replaced "letters/numbers/symbols" hint with one matching the new policy.
- Replaced the hand-rolled SVG paths in `components/icon.tsx` with `lucide-react`. Kept the existing `<Icon name="..." />` wrapper so no call sites changed — adding a new icon now means importing it from lucide-react and adding one line to the `ICONS` map.
- Refined the "Set password" UX: action redirects to `/profile-settings?passwordSet=1` on success → page re-renders with `hasPassword=true` (form swaps to Change Password) and a green confirmation banner shows above the content. Banner auto-dismisses after 5 seconds and clears the URL param via `router.replace`. Defaults `activeTab` to `'password'` when banner is shown so the user lands on the right tab after redirect.
- Packages added: `lucide-react`.

## Set / Change Password (Plan 1 of auth hardening)

- Switched password hashing from `scrypt` to **bcrypt** via `bcryptjs` (pure JS, no native build pain on Windows or Vercel).
- bcrypt has a 72-byte input limit, so `lib/password.ts` SHA-256 pre-hashes the password and base64-encodes it before bcrypt. This safely supports long passphrases.
- Existing scrypt hashes are **not migrated** — wipe dev users with `npx prisma migrate reset --force` (destructive, requires explicit user run).
- Added `lib/validate-password.ts` with shared rules: **min 12, max 128 chars**, any characters allowed (spaces, unicode, special chars).
- Updated `lib/register-user.ts` and `app/register/actions.ts` to use the shared validator (was 8-char min, now 12).
- Added `lib/set-password.ts` with two flows:
  - `setPassword` — first-time setup for Google-only users (rejects if password already exists).
  - `changePassword` — verifies current password, rejects if new === old, updates hash.
- Added `app/profile-settings/actions.ts` with `setPasswordAction` and `changePasswordAction` Server Actions.
- Updated `app/profile-settings/page.tsx` to read `passwordHash` and pass `hasPassword: boolean` to the view (the hash itself never reaches the client).
- Split the Password tab in `profile-settings-view.tsx` into `<SetPasswordForm />` (Google-only users) and `<ChangePasswordForm />` (users with a password). Both use `useActionState`, show error/success messages, and reset on success via `key` prop.
- Login error message remains generic ("Invalid email or password.") to avoid leaking which emails are registered.
- **Manual setup needed:** run `npm install` (already done in this branch — adds `bcryptjs` and `@types/bcryptjs`) and `npx prisma migrate reset --force` to wipe old scrypt-format users.
- Checks: `npx tsc --noEmit` passed. `eslint` on the 8 changed files passed.

## Learning Session System

- Added `Practice And Learning Rules` updates in `AGENTS.md` so learning sessions use `LEARNING.md`.
- Created `LEARNING.md` to track fullstack learning goals, topic sessions, progress, quiz history, and next suggested sessions.
- First tracked learning focus: working with AI coding tools by improving understanding of workflow, structure, patterns, architecture, data flow, auth, APIs, database, and security.
- Updated the learning-session preference so coding topics should include a short preview of relevant project code or file locations before the explanation.
- Added a learning preference for gentle English corrections, especially around technical prompts and project communication.
