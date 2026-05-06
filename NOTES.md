# Task Tracker — Build Notes

## Agent Rules Skill Deduplication

- Compared the local `AGENTS.md` rules with the `next-best-practices` skill.
- Removed duplicate general Next.js Server/Client and Server Action guidance from `AGENTS.md`.
- Kept project-specific rules for Prisma safety, local Server Action file placement, `useActionState`, page/component data ownership, and prop-type reuse.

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
| `/reset-password` | `app/reset-password/page.tsx` | Token-based password reset form |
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

## Resend Action UX + Timing Mitigation

- `app/verify-email/resend/actions.ts` now returns a specific error `"This email is already verified. Please sign in to continue."` when the email belongs to an already-verified user. Other skip cases (no user, google-only) keep the generic success message to avoid email enumeration.
- Added a 500ms minimum-response-time pad using a `try/finally` block so every code path (including early returns and thrown errors) is guaranteed to wait the same minimum before responding. This prevents timing-based enumeration where an attacker could otherwise infer "fast = no user, slow = real email send".

## Resend Provider Implementation (Plan 3 step 8)

- Uses Resend's HTTP API through `fetch`; no `resend` package is required in the current `package.json`.
- Implemented `sendViaResend` in `lib/email/send-email.ts`. Reads `RESEND_API_KEY` from env, returns a clear error if missing.
- `from` resolution order: `options.from` (per-call override) → `process.env.EMAIL_FROM` → `onboarding@resend.dev` (Resend's shared sandbox sender, works without DNS setup).

**Required env vars to actually send real email:**
- `EMAIL_PROVIDER="resend"` — switches the abstraction to the Resend path.
- `RESEND_API_KEY="re_..."` — get from https://resend.com (free tier ~100 emails/day, no credit card).
- `EMAIL_FROM` — optional. Use `onboarding@resend.dev` for testing without a verified domain. For production with your own domain, verify it in the Resend dashboard first, then set e.g. `EMAIL_FROM="noreply@yourdomain.com"`.

**Restart the dev server after changing `.env`** — Next.js caches env vars at startup.

## Email Verification End-to-End Flow (Plan 3 steps 4–7)

**Register flow (step 4)**
- `lib/register-user.ts` now calls `sendVerificationEmail` after creating the user. If the email send fails, registration still succeeds — the failure is logged and the user can request a resend later.
- `app/register/actions.ts` no longer auto-signs the user in. On success, it redirects to `/verify-email`.
- New page `app/verify-email/page.tsx` — the "check your inbox" landing card with a link to resend.
- New stylesheet `app/verify-email/verify-email.module.css` (shared by `/verify`, `/verify-email`, `/verify-email/resend`).

**Verify page (step 5)**
- New page `app/verify/page.tsx` — reads `?token=` from the URL, calls `consumeVerificationToken`, shows success or error card. On success the user is invited to sign in. On failure they get a link to request a new verification email.

**Block login when unverified (step 6)**
- `lib/auth.ts`:
  - `Credentials.authorize` now throws `EmailNotVerifiedError extends CredentialsSignin` (with `code = 'email_not_verified'`) when the password is correct but `user.emailVerified` is null.
  - Google JWT callback sets `emailVerified` for new users and preserves the existing timestamp on subsequent sign-ins (Google has already verified the address for us).
- `app/login/actions.ts` catches `CredentialsSignin` with the `email_not_verified` code and shows the specific message; falls back to the generic "Invalid email or password." for everything else.
- `app/login/login-form.tsx` reads either `?code=` or `?error=` from the URL via a small `mapUrlError` helper.

**Resend verification (step 7)**
- New `app/verify-email/resend/page.tsx`, `resend-form.tsx`, and `actions.ts`.
- The Server Action returns the **same generic success message** regardless of whether the email is registered, to avoid email enumeration.
- Email is only re-sent if the user exists, has a password (registered with credentials), and is not yet verified.

**Manual setup**
- No new env vars required for dev — the `console` email provider prints the verification link to the server console.
- Optional env vars: `APP_URL` (default `http://localhost:3000`), `EMAIL_PROVIDER` (default `console`), `EMAIL_FROM`, `RESEND_API_KEY` (only when going production).

## Email Verification Token Logic (Plan 3 step 3)

- Added `lib/email/templates/verify-email.ts` — pure template builder. Takes `{ name, verifyUrl, expiresAt }`, returns `{ subject, text, html }`. HTML escapes user-supplied name to prevent injection in the email body.
- Added `lib/email/verification.ts`:
  - `createVerificationToken(userId)` — generates a 32-byte URL-safe random token, deletes existing tokens for the user inside a transaction, saves a new one with 24h expiry. One valid token per user.
  - `consumeVerificationToken(token)` — validates token, sets `user.emailVerified = now()`, deletes the token (single use). Expired tokens are cleaned up before returning the error. Returns `{ ok: true, userId } | { ok: false, error }`.
  - `sendVerificationEmail(userId, email, name)` — convenience wrapper: creates a token, builds the email from the template, calls `sendEmail`. Returns Result.
- New optional env var: `APP_URL` — base URL for verification links. Defaults to `http://localhost:3000`. Trailing slashes stripped defensively.
- Tip noticed during this step: after `prisma migrate dev` adds new models, run `npx prisma generate` explicitly if your editor / `tsc` keeps showing "property does not exist on PrismaClient". The migration creates the schema in the DB but the TS client types may need a fresh generate.

## Email Send Abstraction (Plan 3 step 2)

- Added `lib/email/send-email.ts` exposing a single `sendEmail({ to, subject, html, text, from? })` that returns a `Result` shape (`{ ok: true } | { ok: false; error }`).
- Provider chosen at runtime via `EMAIL_PROVIDER` env var. Defaults to `console` so no env setup is required for local dev.
- `console` provider prints safe metadata only. It does not print full email bodies because reset links contain one-time tokens.
- `resend` provider sends real email through Resend's HTTP API when `EMAIL_PROVIDER="resend"` and `RESEND_API_KEY` are set.
- New optional env vars (do not need to set yet for dev):
  - `EMAIL_PROVIDER` — `console` (default) or `resend`.
  - `EMAIL_FROM` — sender address. Defaults to `dev@local.dev` for console mode.
  - `RESEND_API_KEY` — only when `EMAIL_PROVIDER=resend`.

## Email Verification Schema (Plan 3 step 1)

- Added `emailVerified DateTime?` field to `User` (null = not verified yet, timestamp = when verified).
- Added new `EmailVerificationToken` model with `id`, `token` (unique), `userId` (FK with `onDelete: Cascade`), `expiresAt`, `createdAt`. Indexed `userId` for cleanup queries.
- Migration: `20260429100310_add_email_verification`. Applied via `npx prisma migrate dev --name add_email_verification`.
- No code changes yet — abstraction, token logic, and UI come in the next steps.

## Reset Password Flow

- Added `PasswordResetToken` to `prisma/schema.prisma` with `token` unique, `userId` FK, `expiresAt`, and `createdAt`. It uses the same one-token-per-user pattern as email verification, but expires in 1 hour because it can change credentials.
- Restored missing Plan 3 email-verification migration/schema pieces (`emailVerified`, `EmailVerificationToken`, `20260429100310_add_email_verification`) so local migration history matches the database.
- Added migration `20260430081648_add_password_reset_tokens` and regenerated Prisma Client.
- Added `lib/email/password-reset.ts` for token creation, reset email sending, token status checks, one-time token consumption, password hashing, and "new password must differ" validation.
- Added `lib/email/templates/reset-password.ts` for text/html email content with HTML escaping for user-provided names.
- Reworked `/forgot-password` to use a Server Action and generic success message, so the UI does not reveal whether an email is registered.
- Added `/reset-password?token=...` with a Server Component page for token status and a Client Component form using `useActionState`.
- Console email mode intentionally omits the email body because reset links contain one-time tokens. For real reset emails, set `EMAIL_PROVIDER="resend"` and `RESEND_API_KEY`.

**Manual setup**
- Migration already applied locally via `npx.cmd prisma migrate dev --name add_password_reset_tokens`.
- Required for real email sending: `EMAIL_PROVIDER="resend"` and `RESEND_API_KEY`.
- Optional: `APP_URL` controls the reset-link base URL and defaults to `http://localhost:3000`.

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
- Added `lib/validate-password.ts` with shared rules: **min 8, max 128 chars**, any characters allowed (spaces, unicode, special chars).
- Updated `lib/register-user.ts` and `app/register/actions.ts` to use the shared validator.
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

## Deployable MVP Wiring

- Added `app/tasks/actions.ts` for real task mutations: create task, update status, update priority, save description, and add comments. All actions read the current session on the server, validate input, check project/task ownership, write with Prisma, and revalidate affected pages.
- Added `components/tasks/new-task-button.tsx` and CSS for the shared task creation dialog. It is wired into `/my-tasks` and `/project-board`, including per-column Kanban creation.
- Updated My Tasks, Project Board, list view, and task detail panel so status toggles, priority changes, descriptions, comments, and subtask completion persist to the database.
- Updated Profile settings so name/avatar URL saves to the real `User` row. Email remains read-only until an email-change verification flow exists.
- Made Workspace settings safer for deployment by showing only the current solo workspace user. Invite, billing, notification, and delete-account controls are no longer presented as live persisted features.
- Removed the fake project-board invite action because project membership/invites are not backed by the current schema.
- Made Google OAuth optional: if `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are missing, Google providers/buttons are hidden and email/password auth still works.
- Added `.env.example` with Vercel-ready environment variable names and added `postinstall: prisma generate` plus `typecheck` to `package.json`.
- Deleted the unused `lib/data.ts` mock data file; pages now use live query helpers/actions instead of mock imports.
- No Prisma migration needed; this uses the existing schema.
- Checks: `npx.cmd tsc --noEmit` passed, `npm.cmd exec eslint app components lib types -- --max-warnings=0` passed, and `npm.cmd run build` passed when rerun with permission for Next.js child processes.

## React Key Warning Fix

- Fixed duplicate React child keys in activity/comment-style lists by changing JSX list render keys to the map index.
- Scanned UI `.map()` render calls across `app/` and `components/` so mapped children now use index keys instead of values like IDs, labels, action text, or relative time strings.

## Neon Deployment Prep

- Scrubbed `.env.example` so it documents required environment variable names without storing real secrets.
- Added `DIRECT_URL` to the env template for Prisma CLI migration commands against Neon.
- Updated `prisma.config.ts` so Prisma CLI prefers `DIRECT_URL` and falls back to `DATABASE_URL`.
- Added `npm run db:migrate:deploy` as a production-safe migration deploy command.
- Replaced the default README with project-specific setup notes for local dev, Neon, and Vercel environment variables.
- Applied the three existing Prisma migrations to the Neon database using the preserved local Neon env values.
- Security note: because `.env.example` is tracked by Git and previously contained real-looking values, rotate any secrets that were pushed or shared.

## Task Workspace UX Pass

- Removed the shared topbar search box and notification button. The Search page keeps its own search input.
- Dashboard now opens the real task creation dialog, links task titles to their project board, and shows task titles in recent activity. Recent activity older than 30 days is pruned when dashboard activity is loaded.
- Dashboard overdue stats now count only open tasks whose due date is more than 24 hours in the past.
- The shared task `overdue` flag now uses the same 24-hour rule, so My Tasks, Search, Project Board, task tables, and task detail panels match Dashboard.
- My Tasks now has working filter dropdowns for status, priority, due date, project, and assignee. Row checkboxes select tasks for deletion instead of toggling done, and a selected-task delete action removes tasks through a Server Action.
- Task detail panels now update status, priority, and due date through Server Actions. Assignees display avatar plus name.
- Search now passes project/user lookup data into the task detail panel, removes row checkboxes, and has working dropdown filters.
- Project Board now has working priority/assignee/due filters, only List/Board view toggles, and Kanban cards can be dragged between columns to update status.
- Kanban cards now show the full priority label badge instead of only a priority dot.
- Project Board list rows now use checkboxes for selecting tasks, with a selected-task delete action that asks for confirmation. Task detail panels also have a delete button with a confirmation dialog before the task is removed.
- Sidebar project header now links to `/projects`; the plus icon and extra All projects row were removed. Project cards now link to `/project-board?id=<projectId>`.
- Added mobile-friendly layout rules for shell/sidebar/topbar, dashboard, task tables, search results, project cards, board/list views, and task detail panel.
- Added short client-router cache stale times in `next.config.ts` so recent page payloads can be reused briefly during navigation.
- No Prisma schema migration needed.
- Checks: `npx.cmd tsc --noEmit` passed, and `npm.cmd exec eslint -- <changed ts/tsx files>` passed.

## Profile Account + Email Notifications

- Made Profile settings account deletion usable with a confirmation dialog. The Server Action deletes the signed-in user's owned task data and then the client signs out to `/login`.
- Replaced the placeholder notification list with one persisted option: `Task due today`.
- Added `User.emailTaskDueSoon` and `TaskDueSoonEmail` so the app can store the preference and avoid sending duplicate due-soon emails for the same user/task pair.
- Added a protected notification endpoint at `/api/notifications/task-due-soon`. A scheduler can call it with `Authorization: Bearer <CRON_SECRET>` to send emails to verified users for open assigned tasks due today.
- Added the task due-soon email template and sending helper using the existing `sendEmail` provider abstraction.
- Migration applied locally: `20260503073545_add_notification_preferences`. Prisma Client regenerated.

## Due-Today Notification Rule

- Changed the email notification rule from "due in the next 24 hours" to "due today".
- The notification route now selects open assigned tasks where the due date falls between the start of today and the start of tomorrow, so tasks due earlier today are still included.
- Updated the Profile settings notification label and email copy to say "Task due today".

## Task Multi-Select Controls

- Added select-all checkboxes to the My Tasks table and Project Board list table.
- The select-all checkbox selects or clears all currently visible task rows and shows a partial state when only some visible rows are selected.

## Project Review Fixes

- `getRecentActivity` no longer deletes old activity logs as a side effect of a read. Pruning lives in the new `lib/maintenance.ts` (`pruneOldActivityLogs`) and is called from the cron route alongside the due-soon notification job.
- `getRecentActivity` now `include`s the actor user, so the dashboard page no longer issues a second `prisma.user.findMany` to resolve names. `RecentActivityType` gains `userName` and `userAvatarUrl`.
- `getMyTasks` now requires both `assignees.some.userId` and `project.ownerId === userId`. This stays consistent with `canAccessTask`, which is owner-only — assignees on someone else's project will not see tasks they cannot then update. Revisit when adding multi-user collaboration.
- Removed the unused `app/api/dashboard` route (the dashboard page already used the `lib/queries` helpers; the route was duplicate logic).
- `updateTaskDueDateAction` now clears `TaskDueSoonEmail` rows for the affected task inside the same transaction, so the cron can re-email when a task's due date is changed and lands back on "today".
- Checks: `npx tsc --noEmit` passed; `npm exec eslint -- <changed files>` passed.

## Task List vs Detail Split

- Split the `Task` type into two: `Task` (lightweight, used by list/table views) and `TaskDetail extends Task` (rich, used by the detail panel). `Task` now carries `subtaskTotal` and `subtaskDone` counts instead of full subtask rows; `comments` and `activity` only live on `TaskDetail`.
- `lib/queries.ts` now exposes two includes: `TASK_LIST_INCLUDES` (assignees + subtasks-as-status-only) and `TASK_DETAIL_INCLUDES` (the previous wide include). All list helpers (`getMyTasks`, `getProjectTasks`, `getSearchTasks`, `getProjectForUser`) use the lighter include.
- New helper `getTaskDetail(taskId, userId)` and server action `loadTaskDetailAction(taskId)` fetch the heavy fields for the detail panel.
- `components/task-detail-panel.tsx` now fetches its `TaskDetail` on mount (via `loadTaskDetailAction`). Comments and activity show "Loading..." until the fetch completes. The parent components already pass `key={task.id}`, so the panel remounts on task change and resets state automatically.
- `components/my-tasks/task-table.tsx` now reads `task.subtaskTotal` / `task.subtaskDone` for the count pill instead of iterating the full subtask array.

## Vercel Deployment Prep

- Added `vercel.json` with a daily cron entry pointing at `/api/notifications/task-due-soon` (01:00 UTC). Vercel auto-injects `Authorization: Bearer <CRON_SECRET>` when calling, and the existing route handler enforces the bearer check, so the schedule is authenticated end-to-end.
- Added a `vercel-build` script: `prisma migrate deploy && next build`. Vercel uses this script if defined; the regular local `build` script is unchanged. Migrations apply automatically on every deploy (idempotent).
- Added `engines.node = ">=20.0.0"` in `package.json` (Next.js 16 needs Node 20).
- Rewrote the Vercel section of `README.md` into a 5-step walkthrough: provision DB, set env vars, push and deploy, configure cron schedule, post-deploy checks. Listed every env var with its meaning. Noted that Vercel cron schedules are always UTC and Hobby plan allows one cron per day.
- Verified `npx next build` runs clean locally before any push.
- Note: production deploys still need the `add_cascade_on_task_and_project_relations` migration (added in the Cascade Cleanup section below) to be present in `prisma/migrations/` before deploying. Run `npx prisma migrate dev --name add_cascade_on_task_and_project_relations` once Docker is up so the migration file is committed to the repo.

## Cascade Cleanup On Project / Task Deletion

- Added `onDelete: Cascade` to several relations in `prisma/schema.prisma` so deleting a project or task automatically removes its dependent rows:
  - `Task.project`, `Label.project` (Project → cascade)
  - `Comment.task`, `ActivityLog.task`, `TaskLabel.task`, `TaskAssignee.task` (Task → cascade)
  - `TaskLabel.label` (Label → cascade)
  - `TaskAssignee.user` (User → cascade)
- Left untouched on purpose: `Task.parentTask` self-relation (the manual recursive cleanup in `deleteTasksAction` and `delete-account.ts` already handles this) and the user-side FKs `Task.creator`, `Comment.author`, `ActivityLog.actor` (those cases need the deliberate handling that already lives in `delete-account.ts`).
- **Migration needed.** Once Docker is up (`docker compose up -d`), run:
  ```
  npx prisma migrate dev --name add_cascade_on_task_and_project_relations
  npx prisma generate
  ```
- Schema is `prisma validate`-clean; the migration only changes FK constraints (no data rewrite).

## Register Deployment Error Handling

- Diagnosed the Vercel register failure as a production `DATABASE_URL` problem: the deployed app was trying to reach `127.0.0.1:5432`, which is local-only and not reachable from Vercel.
- Wrapped the shared `registerUser` database write path in a safe `try/catch`, so database outages return a friendly registration error instead of exposing a raw Prisma failure to the form/API response.
- No migration needed. The deployment fix is to set Vercel `DATABASE_URL` to the production pooled Postgres URL and redeploy.

## App Navigation Performance Pass

- Added route-level `loading.tsx` fallbacks for the main authenticated pages so client navigation shows an immediate skeleton instead of looking frozen while server data loads.
- Changed `AppShell` to receive already-fetched sidebar data from each page. Pages now load sidebar data in the same `Promise.all` as their own page data, removing the previous page-data-then-shell-data waterfall.
- Simplified task creation to use one nested Prisma create for the task, self-assignee row, and activity log after the ownership check.
- No migration needed.

## Projects New Card Action

- Reused the existing `NewProjectButton` client component for the Projects page "New project" card, so the card now opens the same create-project dialog as the toolbar button.
- Removed the old inactive card-only styles from `project-grid.module.css`.

## Vercel Region Performance Fix

- Set Vercel Functions to `sin1` in `vercel.json`, matching the local Neon database region detected from the connection string (`ap-southeast-1`, Singapore).
- This should reduce production `_rsc` navigation latency because authenticated pages render on the server and query Postgres during route changes.
- The React DevTools `disconnected port object` console message is still extension noise; the real network timing to watch is the `_rsc` request duration after redeploy.

## Email Verification Restore

- Restored the missing email verification flow: verification token/email helpers, `/verify-email`, `/verify-email/resend`, and `/verify?token=...`.
- Registration now creates the user, sends a verification email, and redirects to the check-inbox page instead of signing in immediately.
- Credentials login now blocks users whose `emailVerified` is still null and shows a clear "Please verify your email" message.
- Google sign-in continues to set `emailVerified` because Google has already verified the address.
- No migration needed; the existing `emailVerified` and `EmailVerificationToken` schema pieces were already present. Production still needs `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`, and `APP_URL` set correctly for real emails.

## Removed EMAIL_PROVIDER — Always Resend

- Dropped the `EMAIL_PROVIDER` switch in `lib/email/send-email.ts`. The `console` dev stub is gone; `sendEmail` now always calls Resend. If `RESEND_API_KEY` is unset, it returns `{ ok: false, error: 'RESEND_API_KEY is not set.' }` so callers handle the failure cleanly.
- Updated `.env.example` to remove the `EMAIL_PROVIDER` line and clarify that `RESEND_API_KEY` is required and `EMAIL_FROM` is optional (defaults to `onboarding@resend.dev`, which Resend only delivers to the account owner).
- Updated `README.md` env-var table: removed the `EMAIL_PROVIDER` row and marked `RESEND_API_KEY` as required.
- For local dev: set `RESEND_API_KEY` in your local `.env`, otherwise email-dependent features (registration verification, password reset, due-soon notifications) will fail with the missing-key error.
- No migration needed. Earlier NOTES sections still reference `EMAIL_PROVIDER` — those are historical and left intact as a record of how the system used to work.
- Checks: `npx tsc --noEmit` passed; `npm exec eslint -- lib/email/send-email.ts` passed.

## QA Round 2 — Bug Fixes And Polish

Address the failures and warnings from the second QA pass (everything except email verification, which is being investigated separately).

### Scenario 4 — Live activity log refresh
- Task detail panel now refetches its full detail (comments + activity) the moment a save returns success, so the activity log no longer looks stale until close-and-reopen.
- Implementation: a `detailVersion` counter is bumped after each successful action (status, priority, due date, description, comment). The `loadTaskDetailAction` effect depends on `[task.id, detailVersion]` so each bump triggers a fresh load.
- Action-result side effects (bumpDetail + router.refresh) now run inside wrapped `useActionState` reducers instead of `useEffect`, to comply with React 19's `react-hooks/set-state-in-effect` lint rule.

### Scenario 5 — Bulk delete confirmation
- `/my-tasks` "Delete" toolbar button no longer deletes immediately. It opens a confirmation modal with the same shape as the per-task and account-delete dialogs ("Delete N tasks?", explanation, Cancel + Delete buttons).
- Confirmation copy adapts to selection count: "Delete task?" for one, "Delete N tasks?" for many.
- Review follow-up: modal body now includes the required "Are you sure?" wording from the QA test plan.

### Forgot password copy
- Changed the success message from `"We sent a password reset link."` to `"If an account exists with this email, we've sent a password reset link."` — keeps the existence-leak protection while no longer asserting a send that may not have happened.

### Dashboard My-Tasks row click
- Dashboard "My tasks" widget now navigates to `/project-board?id=<projectId>&taskId=<taskId>`. Project Board reads the `taskId` query param and opens that task's detail panel directly, then strips the param from the URL via `router.replace` so back/refresh doesn't reopen it.
- Review follow-up: the detail panel now opens from `initialTaskId` inside an effect, so another same-page navigation with a new `taskId` is handled instead of relying only on the first render's state initializer.

### Comment Enter-to-submit
- Task detail panel comment textarea now submits on Enter; Shift+Enter inserts a newline. IME composition is respected (`event.nativeEvent.isComposing`) so Asian input methods work normally. Empty comments and pending-state are guarded.

### Date inputs DD/MM/YYYY
- Added `lang="en-GB"` to the two `<input type="date">` (task detail panel due date, new-task dialog due date). Chrome/Edge use the element's `lang` attribute to pick the locale for date rendering, so the placeholder and displayed value are consistently `DD/MM/YYYY` regardless of OS locale. The submitted value stays `YYYY-MM-DD` per the HTML spec.

### Avatar broken image fallback
- `Avatar` is now a client component. When `avatarUrl` is provided, it renders `<img>` with an `onError` handler that flips to the initials fallback if the image fails to load. Failure flag resets when the URL prop changes (using the React 19 idiomatic state-from-props pattern: conditional `setState` during render guarded by a tracked-prev value).

### Account delete two-click race
- The confirmation modal in profile settings is now always mounted; its visibility is controlled by `data-open="true|false"` toggling between `display: none` and `display: flex`. This eliminates the mount/unmount race that could swallow the first click. Added `aria-haspopup="dialog"` to the trigger button via a new optional `ariaHasPopup` prop on `Btn`.

### 503s on /my-tasks?_rsc
- Not reproduced in current dev session (`.codex-next-dev.err.log` empty). Likely Turbopack compile races during hot reload or transient pg pool churn. Recommended next step if it recurs in production: capture server logs, check `DATABASE_URL` connection pool sizing.

### Files touched
- `components/task-detail-panel.tsx` — bumpDetail wiring, Enter-to-submit comment, lang="en-GB" on date input
- `components/my-tasks/task-table.tsx` + `.module.css` — bulk delete confirmation modal, deleteWithCleanup wrapper
- `components/dashboard/my-tasks-table.tsx` — dashboard row link includes `taskId`
- `app/project-board/page.tsx` + `components/project-board/project-board-view.tsx` — accept `taskId` query, open panel, strip param
- `app/forgot-password/actions.ts` — softer copy
- `components/avatar.tsx` — onError fallback, prev-prop tracking
- `components/btn.tsx` — `ariaHasPopup` prop, event-typed onClick
- `app/profile-settings/profile-settings-view.tsx` + `.module.css` — always-mounted confirm dialog, data-open toggle
- `components/tasks/new-task-button.tsx` — lang="en-GB" on date input

### Checks
- `npx tsc --noEmit` — passed
- `npx eslint <changed files>` — passed (resolved a `react-hooks/set-state-in-effect` warning by moving side effects out of `useEffect` into action-wrapper functions)

## Password Minimum Length Update

- Lowered the shared password minimum from 12 characters to 8 characters in `lib/validate-password.ts`.
- Because register, reset-password, and profile-settings forms all import `PASSWORD_MIN_LENGTH`, their hints and HTML `minLength` checks now follow the new 8-character rule automatically.
- Checks: `npx.cmd tsc --noEmit` passed; `npm.cmd exec eslint -- lib/validate-password.ts` passed.

## Resend Delivery Diagnostics

- Root cause found: local `.env` is configured with an `EMAIL_FROM` sender on `resend.dev`. Resend only allows that testing sender domain to deliver to the Resend account owner's email address; normal users need `EMAIL_FROM` to use a verified custom domain.
- Improved `lib/email/send-email.ts` so failed Resend responses include the safe provider error message and a clearer `resend.dev` sender hint. This should make future registration/resend logs point directly to the configuration problem instead of only showing the HTTP status code.

## Mock-Friendly Email And Auth Flow

- Reintroduced email provider modes in `lib/email/send-email.ts`: `EMAIL_PROVIDER=console` logs email text to the server console, while `EMAIL_PROVIDER=resend` sends through Resend. Without an explicit env var, development defaults to `console` and production defaults to `resend`.
- Added `AUTH_REQUIRE_EMAIL_VERIFICATION`. The mock/default path is `false`, so credentials users can sign in immediately after registration. Setting it to `true` restores the old "must verify email before sign-in" behavior.
- Registration now auto-signs credentials users into `/dashboard` when verification is not required. When verification is required, it still sends the verification email and redirects to `/verify-email`.
- Password reset stays token-based for safety. In console email mode, the one-time reset link is written to server logs instead of being shown just because someone typed a valid email address.
- Due-soon notification filtering now only requires `emailVerified` when email verification is required.

## Next Best-Practices Review Fixes

- Scoped `getUsersBasic(userId)` and `/api/users` to the current signed-in user until a real Workspace model exists, so signed-in users cannot enumerate every account in the database.
- Added `lib/task-api-validation.ts` for task Route Handler parsing: JSON object checks, enum validation, text length checks, finite position checks, and `YYYY-MM-DD` due-date parsing.
- Hardened `/api/tasks` and `/api/tasks/[id]` so invalid input returns `{ error }` with a 400 response instead of falling through to Prisma errors. Task API mutations now revalidate the same task views as Server Actions.
- Removed the experimental global `staleTimes` client cache config from `next.config.ts`; authenticated dynamic pages now use the Next.js default dynamic stale time.
- Split `/forgot-password` into a Server Component page and a small Client Component form.
- Replaced the native avatar `<img>` with `next/image` using explicit dimensions and `unoptimized` for arbitrary user-provided URLs.
- No migration needed.
- Checks: `npm.cmd run typecheck` passed; `npm.cmd exec eslint -- <changed files>` passed.

## Resend Verified Domain Sending

- Updated the shared email sender default from Resend's sandbox sender to `Taskr <noreply@notification.jarut-dev.com>`, matching the verified Resend domain.
- Added the required `User-Agent` header to direct Resend HTTP API requests and wrapped network failures so callers receive `{ ok: false, error }` instead of an uncaught fetch exception.
- Updated `.env.example` and `README.md` so production setup points verification, password reset, and due-today emails at the verified sender domain.
- Verification and reset password already route through `sendEmail`, so no new Prisma migration or token-flow rewrite was needed.
- Production env needed for real delivery: `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM="Taskr <noreply@notification.jarut-dev.com>"`, and a correct `APP_URL`.

## Unverified Login Resend Redirect

- Changed the credentials login Server Action so `email_not_verified` redirects to `/verify-email/resend?email=<email>` instead of only showing an error on the login page.
- The resend verification page now reads async `searchParams` and passes the email into the form, so the user can send a fresh verification link without typing the address again.
- Added `defaultValue` support to `InputField` for editable prefilled fields.
- This redirect only happens after the password check succeeds in `Credentials.authorize`, so it does not create a new account-enumeration path.
- Checks: `npx.cmd tsc --noEmit` passed; `npm.cmd exec eslint -- app/login/actions.ts app/verify-email/resend/page.tsx app/verify-email/resend/resend-form.tsx components/input-field.tsx lib/email/send-email.ts` passed.

## Project Card Delete Confirmation

- Added a project delete Server Action with session and ownership checks. It deletes only projects owned by the signed-in user and revalidates project/task views afterward.
- Added a trash icon button on each Projects page card. Clicking it opens a confirmation dialog with Cancel and Delete project actions instead of deleting immediately.
- Changed project cards from a full-card `<Link>` into a card with a link body plus a separate delete button, avoiding nested interactive elements.
- Confirmed the due-today task notification email system already exists: `/api/notifications/task-due-soon`, `sendTaskDueSoonNotifications`, `TaskDueSoonEmail` duplicate prevention, and the Vercel daily cron.
- No migration needed.
- Checks: `npx.cmd tsc --noEmit` passed; `npm.cmd exec eslint -- app/projects/actions.ts components/projects/project-grid.tsx` passed. ESLint ignores CSS modules in this config, so `components/projects/project-grid.module.css` was not linted.

## Deleted Account Session Invalidation

- JWT sessions now verify that `token.id` still belongs to an existing `User` in `lib/auth.ts`.
- If an account is deleted in one browser while another browser still has the old signed cookie, Auth.js now receives `null` from the JWT callback and treats that stale cookie as signed out.
- `getSidebarData` now redirects to `/login` if the user row is missing, so protected pages cannot render with the sidebar fallback user named `Unknown`.
- No migration needed.
- Checks: `npx.cmd tsc --noEmit` passed; `npm.cmd exec eslint -- lib/auth.ts lib/queries.ts` passed.

## Sidebar, Empty Project CTA, And Google Profile Preservation

- Sidebar project navigation now uses a plain `Projects` section label plus a dedicated `All Projects` link at the top of the project list.
- Empty project states in `NewTaskButton` now link to `/projects` with the label `Create New Project` instead of showing a disabled task button.
- Google sign-in now preserves saved profile edits for existing users. New Google users still get their initial name/avatar from Google, but later Google logins no longer overwrite `User.name` or `User.avatarUrl`.
- Profile settings copy was tightened: profile photo hint is `Paste an image URL`, and the email hint was removed.
- Profile settings field rows now center labels and controls, and profile inputs/buttons use the same smaller control text size as compact filter controls.
- No migration needed.
- Checks: `npx.cmd tsc --noEmit` passed; `npm.cmd exec eslint -- components/sidebar.tsx components/tasks/new-task-button.tsx lib/auth.ts app/profile-settings/profile-settings-view.tsx` passed.
