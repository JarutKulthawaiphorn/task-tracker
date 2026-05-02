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

## Vercel Environment Variables

In Vercel, add these under Project Settings -> Environment Variables:

- `DATABASE_URL`
- `DIRECT_URL`
- `AUTH_SECRET`
- `AUTH_URL`
- `APP_URL`
- `EMAIL_PROVIDER`
- `EMAIL_FROM`
- `RESEND_API_KEY` if `EMAIL_PROVIDER` is `resend`
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` if Google login is enabled

For production:

- `AUTH_URL` should be your deployed site URL.
- `APP_URL` should be your deployed site URL.
- `EMAIL_PROVIDER` should usually be `resend` once you want real emails.

After changing Vercel environment variables, redeploy the app.

## Checks

```bash
npm run typecheck
npm exec eslint app components lib types -- --max-warnings=0
npm run build
```
