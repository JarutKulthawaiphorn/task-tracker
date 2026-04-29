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
| Server and client boundaries | Know when to use Server Components, Client Components, Server Actions, and API routes. | Not started | Important for Next.js App Router. |
| Data flow | Trace data from database or mock data to page props, components, forms, and UI updates. | Not started | Helps debug and design features. |
| Auth and security | Understand sessions, current user checks, ownership checks, and safe errors. | In progress | Started with the login/register flow and NextAuth session handling. |
| Database and Prisma | Understand schema models, relations, migrations, generated client, and query helpers. | Not started | Useful for real app data. |
| API design | Understand route handlers, validation, status codes, and consistent error shapes. | Not started | Helps connect frontend and backend safely. |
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

## Quiz History

| Date | Topic | Question | User Answer Summary | Result |
|---|---|---|---|---|
| 2026-04-28 | Practice rules | Why explain what changed and why? | It helps learning and improves future prompts. | Correct |
| 2026-04-28 | Practice rules | Should quizzes be random theory or connected to the code/change? | Connected to the code/change. | Correct |

## Next Suggested Sessions

- Project structure tour: what each folder does and why.
- Server vs client in Next.js: how to decide where code belongs.
- Data flow trace: follow one task from database/mock data to the UI.
- Auth safety basics: why the session user is the source of truth.
