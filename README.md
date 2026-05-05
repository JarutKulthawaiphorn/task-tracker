# Task Tracker

A Next.js 16 task tracker using Prisma, PostgreSQL, and NextAuth.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local `.env` file from `.env.example`, then replace the placeholder values.

Important: `.env.example` is only a template. Real connection strings, API keys, OAuth secrets, and auth secrets belong in `.env` locally and in your hosting provider's environment variables for production.

3. Start local Postgres if you are using the Docker database:

```bash
docker compose up -d
```

4. Apply migrations and generate Prisma Client:

```bash
npx prisma migrate dev
npx prisma generate
```

5. Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Neon Database Setup

Neon hosts the PostgreSQL database. The Next.js app still runs on a web host such as Vercel.

Use two Neon connection strings when possible:

- `DATABASE_URL`: pooled Neon connection string for the running app. The hostname usually contains `-pooler`.
- `DIRECT_URL`: direct Neon connection string for Prisma migration commands.

Both should include `sslmode=require`.

After setting the Neon values in your local `.env`, deploy the existing migrations to Neon:

```bash
npm run db:migrate:deploy
npx prisma generate
```

## Deploy To Vercel

### 1. Provision a production database

Use Neon (or any PostgreSQL provider that supports SSL). You will need two connection strings:

- `DATABASE_URL`: pooled connection used at runtime (hostname usually contains `-pooler`).
- `DIRECT_URL`: direct connection used by `prisma migrate deploy` during build.

Both must include `sslmode=require`.

### 2. Set environment variables in Vercel

Project Settings -> Environment Variables. Required:

| Name | Value |
|---|---|
| `DATABASE_URL` | Neon pooled URL |
| `DIRECT_URL` | Neon direct URL |
| `AUTH_SECRET` | Generate with `npx auth secret` |
| `AUTH_URL` | Your production URL, e.g. `https://your-app.vercel.app` |
| `APP_URL` | Your production URL (used in email links) |
| `EMAIL_PROVIDER` | `console` for mock/dev links in server logs, or `resend` for real email. Defaults to `console` in development and `resend` in production. |
| `AUTH_REQUIRE_EMAIL_VERIFICATION` | `false` lets users use the app without email verification. Set `true` only when real email sending is configured. |
| `EMAIL_FROM` | Verified sender address for Resend (e.g. `noreply@yourdomain.com`). If unset, defaults to `onboarding@resend.dev`, which only delivers to your Resend account owner. |
| `RESEND_API_KEY` | Resend API key. Required when `EMAIL_PROVIDER=resend`. |
| `CRON_SECRET` | Long random string. Vercel auto-injects `Authorization: Bearer <CRON_SECRET>` when calling cron endpoints, and the route rejects anything else. |
| `GOOGLE_CLIENT_ID` | Optional — leave blank to hide the Google login button |
| `GOOGLE_CLIENT_SECRET` | Optional |

After editing env vars, redeploy.

### 3. Deploy

The repo includes:

- `vercel.json` — schedules a daily call to `/api/notifications/task-due-soon`.
- A `vercel-build` script in `package.json` — runs `prisma migrate deploy` (against `DIRECT_URL`) before `next build`. This way every deploy applies any pending migrations automatically. Migrations are idempotent — applying the same one twice is a no-op.
- `engines.node = ">=20.0.0"` — Next.js 16 requires Node 20.

To deploy:

1. Push the repository to GitHub / GitLab / Bitbucket.
2. In Vercel, "New Project" -> import the repo. Framework auto-detects as Next.js.
3. Confirm env vars from step 2 are set for the Production environment.
4. Click "Deploy". Vercel will run `npm install` (`postinstall` triggers `prisma generate`), then `vercel-build`.

### 4. Configure the cron schedule

`vercel.json` currently runs the due-soon job at **01:00 UTC daily**. Vercel cron schedules are always in UTC. To change it, edit the `schedule` cron expression in `vercel.json` and redeploy. Pick a time in the early morning of the timezone where most of your users live.

The Hobby plan allows one cron per day. Pro and above allow finer schedules.

### 5. After deploy

- Sign up for an account through the deployed site to confirm Credentials login works end-to-end.
- For a mock deployment without a real email domain, set `EMAIL_PROVIDER=console` and `AUTH_REQUIRE_EMAIL_VERIFICATION=false`. Password reset links will appear in server logs instead of being emailed.
- For a real deployment, verify a sender domain, then set `EMAIL_PROVIDER=resend`, `EMAIL_FROM`, and `RESEND_API_KEY`. Set `AUTH_REQUIRE_EMAIL_VERIFICATION=true` if you want to require email verification before sign-in.
- If you set `GOOGLE_CLIENT_ID`, add the Vercel domain to your Google OAuth "Authorized redirect URIs": `https://your-app.vercel.app/api/auth/callback/google`.
- Trigger the cron manually by calling `POST /api/notifications/task-due-soon` with `Authorization: Bearer <CRON_SECRET>` to verify email sending works.

## Checks

```bash
npm run typecheck
npm exec eslint app components lib types -- --max-warnings=0
npm run build
```
