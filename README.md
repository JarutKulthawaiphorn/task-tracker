# Taskr

A full-stack, multi-user task tracker that organizes work into **projects → tasks → subtasks →
comments**, with assignees, labels, an activity log, and a daily "due soon" email reminder.

Built on Next.js 16 (App Router, React Server Components, Server Actions) and PostgreSQL via Prisma,
with end-to-end TypeScript, NextAuth v5 authentication, and Zod-validated API boundaries.

## Features

- **Authentication** — Credentials + optional Google OAuth on NextAuth v5, with email verification,
  password reset, and per-user profile settings.
- **Projects** — Create, rename, recolor, archive, and delete the projects you own.
- **Tasks** — Title, description, status (`todo`, `in_progress`, `done`, `archived`), priority
  (`low`, `medium`, `high`, `urgent`), and due date, ordered via a `position` field.
- **Subtasks** — Self-referential parent/child relationship for breaking work down.
- **Assignees and labels** — Many-to-many assignment of users to tasks, and per-project colored
  labels attached to tasks.
- **Comments and activity log** — Threaded discussion with edit timestamps, plus an append-only
  history of task changes with JSON metadata.
- **Views** — Dashboard, Projects, Project Board (Kanban), My Tasks, Inbox, and Search.
- **Due-soon reminders** — A daily Vercel cron (01:00 UTC) calls `/api/notifications/task-due-soon`
  and emails users about upcoming tasks, de-duplicated via `TaskDueSoonEmail`.

## Architecture

- **Data access is ownership-scoped.** Every project belongs to a user, and queries
  (`lib/queries.ts`) are scoped to the authenticated session, so users only ever see and mutate
  their own projects and the tasks within them.
- **Auth is layered.** NextAuth v5 (`lib/auth.ts`) handles credentials and optional Google OAuth;
  `AUTH_REQUIRE_EMAIL_VERIFICATION` gates unverified credential users, and sensitive endpoints
  (login, register, verification resend, password reset) are rate-limited.
- **Email is provider-abstracted.** `EMAIL_PROVIDER` switches between a console stub for local
  development and Resend in production, so the same flows work with or without a real email domain.
- **Validation lives at the boundary.** Every API request body is parsed with a Zod schema before it
  reaches the database; rate limiting (`lib/rate-limit.ts`) is Upstash-backed and degrades gracefully
  — if the Redis env vars are unset the app still runs with limiting disabled and a logged warning.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend + Backend | Next.js 16 (App Router), React 19, TypeScript 5 |
| Data | PostgreSQL, Prisma 7 (Neon in prod, Docker locally) |
| Auth | NextAuth v5 (`@auth/prisma-adapter`), bcryptjs |
| UI | Tailwind CSS 4, lucide-react |
| Email | Resend (prod) / console (dev) |
| Rate limiting | Upstash Redis |
| Validation | Zod 4 |
| Tooling | ESLint, Vitest, Testing Library, Playwright |

## Getting started

**Prerequisites:** Node.js 20+, npm, and a PostgreSQL database (Docker locally, or Neon in the cloud).

```bash
npm install
cp .env.example .env   # fill in the values below
docker compose up -d   # start local Postgres (skip if using Neon)
```

Apply migrations and generate the Prisma client, then start the dev server:

```bash
npx prisma migrate dev
npx prisma generate
npm run dev
```

Open http://localhost:3000.

> `.env.example` is only a template — real connection strings, API keys, and secrets belong in your
> local `.env` and in your host's environment variables, never in the repo.

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Pooled Postgres connection used at runtime (Neon hostname contains `-pooler`) |
| `DIRECT_URL` | Direct Postgres connection used by Prisma migrations |
| `AUTH_SECRET` | NextAuth signing secret — generate with `npx auth secret` |
| `AUTH_URL` | App URL for auth callbacks (e.g. `http://localhost:3000`) |
| `APP_URL` | App URL used in email links |
| `EMAIL_PROVIDER` | `console` (logs links) or `resend` (real email); defaults to `console` in dev |
| `AUTH_REQUIRE_EMAIL_VERIFICATION` | `true` blocks unverified credential users; keep `false` without real email |
| `EMAIL_FROM` | Verified Resend sender; defaults to `Taskr <noreply@notification.jarut-dev.com>` |
| `RESEND_API_KEY` | Resend API key — required when `EMAIL_PROVIDER=resend` |
| `CRON_SECRET` | Bearer token the cron route requires on `/api/notifications/task-due-soon` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional — leave blank to hide the Google login button |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional — enable rate limiting; disabled if unset |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` / `npm run build` / `npm run start` | Run the app in dev / build / production |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript checks |
| `npm run test` / `npm run test:run` / `npm run test:coverage` | Unit and integration tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) |
| `npm run db:migrate:deploy` | Apply pending migrations to the target database |

## Testing

Vitest covers unit and integration tests (with Testing Library for components), and Playwright covers
critical user flows end-to-end in `e2e/`. Run `npm run test:coverage` for a coverage report.

## Deployment

Designed for Vercel with a PostgreSQL provider such as Neon. The `vercel-build` script runs
`prisma migrate deploy` (against `DIRECT_URL`) before `next build`, so every deploy applies pending
migrations automatically — migrations are idempotent, so re-applying one is a no-op. `vercel.json`
schedules the due-soon reminder daily at 01:00 UTC; trigger it manually with
`POST /api/notifications/task-due-soon` and `Authorization: Bearer <CRON_SECRET>` to verify email
sending. Set the variables above for the Production environment, then redeploy.

## Project structure

```text
app/                   App Router pages, API routes, and layouts
  api/                 REST endpoints (tasks, projects, labels, users, auth, notifications)
  dashboard/ …         Authenticated views (projects, project-board, my-tasks, inbox, search)
  login/ register/ …   Auth flows (verify, forgot/reset password, profile settings)
components/            UI primitives and feature components
lib/                   Server code: auth, Prisma client, email, rate limiting, queries, schemas
prisma/                schema.prisma and migrations
__tests__/             Vitest unit and integration tests
e2e/                   Playwright tests
```
