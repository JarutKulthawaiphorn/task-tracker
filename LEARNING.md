# Learning Memo

This file tracks fullstack learning sessions for the task-tracker project. Use it when the user asks to start a learning session, review a topic, or check understanding.

## Main Goal

Build the skills needed to work well with AI coding tools and create stronger fullstack projects. Focus on understanding workflow, project structure, patterns, architecture, data flow, debugging, and product-quality decisions.

## How To Run A Learning Session

1. Read this file before starting.
2. Ask which topic to practice if the user did not choose one.
3. Ask one to three focused questions about the topic.
4. Explain missing ideas in simple language with examples from this project.
5. For coding questions, preview the relevant project code or file location before explaining the concept.
6. Gently correct English phrasing when useful, especially for technical prompts and project communication.
7. Update this file after the user answers, learns a concept, or a new project feature adds a new learning goal.

## Current Learning Focus

| Topic | Goal | Status | Notes |
|---|---|---|---|
| Project workflow | Understand how a feature moves from request to plan, files, code, checks, and notes. | Not started | Useful for working with AI as a teammate. |
| Project structure | Understand why `app/`, `components/`, `lib/`, `types/`, and `prisma/` exist. | Not started | Connect each folder to its responsibility. |
| Server and client boundaries | Know when to use Server Components, Client Components, Server Actions, and API routes. | In progress | Practiced why `/projects` can query Prisma from a Server Component without exposing database code to the browser. |
| Data flow | Trace data from database or mock data to page props, components, forms, and UI updates. | In progress | Practiced with `/projects` and `/dashboard`: session user -> Prisma query helpers -> transformed props -> presentational components. |
| Auth and security | Understand sessions, current user checks, ownership checks, reset tokens, and safe errors. | In progress | Started with login/register and added password reset with generic success messages. |
| Database and Prisma | Understand schema models, relations, migrations, generated client, and query helpers. | In progress | Password reset added a token table, migration drift cleanup, and Prisma client generation. |
| API design | Understand route handlers, validation, status codes, and consistent error shapes. | In progress | Added task API parsing so invalid JSON, enums, dates, and long text return `{ error }` instead of raw server failures. |
| Architecture decisions | Understand why code is split into pages, reusable components, helpers, and actions. | Not started | Builds senior developer judgment. |
| AI collaboration | Learn how to ask for changes, review plans, check results, and use explanations/quizzes. | In progress | Started by creating this memo and AGENTS.md rules. |

## Session Log

### 2026-04-28 - Learning System Setup

- Added a reusable learning-session workflow to `AGENTS.md`.
- Created this `LEARNING.md` memo to track topics, progress, quiz history, and goals.
- Current understanding shown by the user: quizzes should connect to the code or change being discussed, and explanations help improve both coding understanding and future prompts.
- Added the user's preference that coding-topic questions should include a short preview of relevant project code, such as showing how a function like `signIn` is used, followed by a brief explanation.
- Added the user's preference for short English corrections during learning sessions, especially to improve technical communication.

### 2026-04-28 - Login/Register Flow

- Reviewed how `/login` and `/register` redirect already-authenticated users away from auth pages.
- Explained how client forms submit to Server Actions with `useActionState`.
- Connected the register flow to `registerUser`, password hashing, Prisma user creation, and automatic sign-in.
- Connected the login flow to NextAuth credentials authorization, password verification, JWT session creation, and protected page access.
- Reviewed `lib/auth.ts` in more detail: providers, exported helpers, credentials `authorize`, Google user upsert, JWT callback, session callback, and custom auth pages.

### 2026-04-30 - Reset Password Flow

- Added a password-reset feature using the same core token pattern as email verification: generate a random token, store it with an expiry, email a link, consume it once, then delete it.
- Practiced email-enumeration safety: `/forgot-password` returns the same success message whether the email exists or not.
- Practiced Prisma migration workflow: restored the missing Plan 3 email-verification migration to fix drift, added `PasswordResetToken`, ran `prisma migrate dev`, then ran `prisma generate`.
- Practiced Server Component vs Client Component boundaries: `/reset-password/page.tsx` checks token status on the server, while `reset-password-form.tsx` uses `useActionState` for interactive form state.

### 2026-05-01 - Projects List Database Wiring

- Confirmed `/projects` reads real project data on the server using the signed-in user's session id.
- Practiced the Server Component boundary: Prisma/database code stays on the server and is not shipped to the browser.
- Practiced defensive UI math: project progress must handle `taskCount === 0` so the UI does not display `NaN%`.

### 2026-05-01 - Dashboard Database Wiring

- Confirmed `/dashboard` already reads real database data through query helpers for tasks, projects, stats, recent activity, and the current user.
- Removed an unused mock helper so the project has less confusing old data code.
- Practiced empty states: real databases can return empty lists, so UI sections should still look intentional.

### 2026-05-01 - Project Creation

- Added the first real project creation flow using a Server Action.
- Practiced mutation safety: even though the button is in the UI, the server action still checks the session and validates form values.
- Practiced post-mutation navigation: after creating a project, the app redirects to `/project-board?id=<projectId>`.

### 2026-05-02 - Deployable MVP Wiring

- Added real task mutations with Server Actions: create, status update, priority update, description save, and comment create.
- Practiced the key fullstack rule for forms: the client can show the form, but the server action must validate input, check the logged-in user, check ownership, write with Prisma, and revalidate pages.
- Practiced deployment readiness: `.env.example` documents required Vercel variables, `postinstall` runs Prisma generate, and `next build` verifies the app can compile for production.
- Practiced honest UI: settings controls that are not backed by a database table should be read-only or disabled, not pretend to persist.

### 2026-05-02 - Neon Deployment Prep

- Practiced the difference between a database host and an app host: Neon hosts PostgreSQL, while Vercel or another platform hosts the Next.js app.
- Practiced secret hygiene: `.env.example` should contain placeholders only; real values belong in ignored local env files or hosting-provider environment variables.
- Practiced production migration flow: `prisma migrate deploy` applies existing migrations to a production database without creating a new dev migration.
- Added `DIRECT_URL` as the preferred Prisma CLI connection string, while `DATABASE_URL` stays focused on the running app.
- Applied the existing migrations to Neon and confirmed the production build still passes.

### 2026-05-03 - Task Workspace UX Pass

- Practiced client-side filters: the full task list still comes from the server, then React state narrows what is visible without another database query.
- Practiced Server Actions for mutations: delete, status, priority, and due-date changes still validate the signed-in user and task ownership on the server before Prisma writes.
- Practiced optimistic UI: the task detail panel updates dropdown/date values immediately, then refreshes the route after the server confirms the change.
- Practiced client router caching vocabulary: `staleTimes` lets the browser reuse recent page payloads briefly during navigation, while `revalidatePath` still refreshes data after writes.
- Practiced responsive design basics: mobile support often means changing layout flow, wrapping controls, and allowing wide data tables to scroll horizontally.
- Practiced destructive-action UX: list checkboxes now mean multi-select, while delete buttons open a confirmation dialog before the Server Action deletes task data.
- Practiced notification architecture: a user preference controls intent, a scheduled route does delivery work, and a join table prevents duplicate notification emails.
- Practiced date-window logic: "due today" should compare against the start of today and start of tomorrow, not "now plus 24 hours".
- Practiced bulk-selection UX: a header checkbox can represent none, some, or all visible rows, while row checkboxes still control one task at a time.

### 2026-05-03 - Navigation Performance Debugging

- Practiced the difference between real speed and perceived speed: a route may still wait on server/database work, but `loading.tsx` gives the user immediate feedback instead of leaving the old page frozen.
- Practiced request waterfalls: if a page fetches its data first and an inner shell fetches sidebar data afterward, navigation waits for both steps in sequence.
- Changed the app pages so sidebar data loads in parallel with page data, and changed task creation to use one nested Prisma create for related rows after the ownership check.
- Practiced Server/Client Component composition: a mostly server-rendered grid can include a small client component for one interactive card instead of making the whole grid client-side.

### 2026-05-03 - Email Verification Repair

- Restored the registration verification flow: create account -> create one-time token -> send email -> verify token -> set `emailVerified`.
- Practiced why verification links need an app base URL (`APP_URL`) in production; otherwise emails can point to localhost or the wrong domain.
- Practiced why credentials login should check `emailVerified`, while Google login can mark the email verified because Google already verified ownership.

### 2026-05-04 - Mock Email Mode And Optional Verification

- Practiced separating auth policy from email delivery: `AUTH_REQUIRE_EMAIL_VERIFICATION` controls whether users are blocked before verification, while `EMAIL_PROVIDER` controls whether email is logged or sent through Resend.
- Added console email mode for mock/local development, so reset links can be tested without owning a real domain.
- Kept password reset token-based. Knowing a user's email is not enough to set a new password; the user still needs the one-time reset link.

### 2026-05-05 - Next Best-Practices Review Fixes

- Practiced Route Handler safety: public API routes need server-side parsing for JSON shape, enum values, dates, lengths, and numeric fields before Prisma sees the data.
- Practiced privacy scoping: until the app has a Workspace model, user lookup helpers should return only the signed-in user instead of every user in the database.
- Practiced Server/Client boundaries: `/forgot-password/page.tsx` can stay a Server Component while only the form uses `useActionState` in a Client Component.
- Practiced client cache tradeoffs: global dynamic `staleTimes` can make authenticated task data feel stale, so the app returned to Next.js defaults.

### 2026-05-05 - Resend Verified Domain Setup

- Connected the existing verification and password-reset email flows to the verified Resend sender domain `notification.jarut-dev.com`.
- Practiced sender identity: after a domain is verified in Resend, the app can send from an address at that domain, such as `noreply@notification.jarut-dev.com`.
- Practiced provider configuration: `EMAIL_PROVIDER=resend` turns on real sending, `RESEND_API_KEY` authenticates the request, `EMAIL_FROM` controls the sender, and `APP_URL` controls the link users click.
- Practiced defensive integration code: the shared email sender returns safe `{ ok: false, error }` results for missing keys, failed Resend responses, or network failures instead of leaking secrets or raw crashes.
- Updated the unverified-login path so a user who knows the correct password is redirected to `/verify-email/resend`, with their email prefilled. This is safe because the redirect happens only after the password is verified.
- Added project deletion from the Projects page with a confirmation dialog. Practiced destructive-action safety: the client asks for confirmation, but the Server Action still checks the signed-in user owns the project before deleting.
- Confirmed due-today task notification emails were already implemented through a cron-protected Route Handler and a `TaskDueSoonEmail` table that prevents duplicate emails for the same user/task pair.

### 2026-05-05 - Deleted Account Session Invalidation

- Practiced stateless JWT session safety: a browser cookie can outlive the database user row it points to.
- Updated the auth callback so every session read verifies `token.id` still exists in `User`; if it does not, the JWT callback returns `null` and the app treats the browser as logged out.
- Updated sidebar data loading to fail closed: if the current user row is missing, the app redirects to `/login` instead of showing an `Unknown` account.
- Practiced the limitation of stateless cookies: the server cannot directly reach into Chrome from Edge, but it can reject Chrome's old cookie on the next request.

### 2026-05-06 - Navigation Empty States And OAuth Profile Safety

- Practiced empty-state navigation: when a user has no projects, the new-task control should guide them to create a project instead of becoming a dead disabled button.
- Practiced Link vs. button intent: `/projects` navigation uses `next/link` because it is a normal route change, while opening the task dialog stays a button because it changes local UI state.
- Practiced OAuth merge safety: Google profile data is useful when creating a new account, but after the user edits their saved profile, later Google logins should not overwrite those app-owned fields.

## Quiz History

| Date | Topic | Question | User Answer Summary | Result |
|---|---|---|---|---|
| 2026-04-28 | Practice rules | Why explain what changed and why? | It helps learning and improves future prompts. | Correct |
| 2026-04-28 | Practice rules | Should quizzes be random theory or connected to the code/change? | Connected to the code/change. | Correct |
| 2026-04-30 | Reset password security | Why does `/forgot-password` show the same success message even if the email does not exist? | To stop attackers from discovering which emails belong to users. | Correct |
| 2026-04-30 | Reset password security | Why should the reset token be deleted after one successful password change? | To stop a found or stolen reset link from being reused to change the password again. | Correct |
| 2026-05-01 | Server Component safety | Why can a Server Component safely call a Prisma query helper? | Server Components run on the server, so database code and secrets are not shipped to the client. | Correct |
| 2026-05-01 | Defensive UI math | Why does `taskCount === 0` need special handling before calculating a percentage? | Dividing by zero makes the percentage invalid, so the UI could show `NaN%`. | Correct |
| 2026-05-01 | Mock cleanup | Why is it helpful to delete unused mock files once a page is live? | It keeps the project cleaner and avoids confusing old code. | Correct |
| 2026-05-01 | Empty states | Why should real database UI handle empty lists, even if mock data always had items? | Empty lists are normal for new users starting to use the app. | Correct |
| 2026-05-05 | Resend provider config | Which env var decides whether the app logs emails or sends through Resend? | `EMAIL_PROVIDER`. | Correct |
| 2026-05-05 | Email links | Why does `APP_URL` matter for verification/reset emails? | Thought it redirects users after verification/reset. Clarified that it builds the clickable email link's base URL. | Partly correct |

## Next Suggested Sessions

- Project structure tour: what each folder does and why.
- Server vs client in Next.js: how to decide where code belongs.
- Data flow trace: follow one task from database/mock data to the UI.
- Auth safety basics: why the session user is the source of truth.
