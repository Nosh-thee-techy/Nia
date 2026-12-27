# Nia

Plan with intention. Live it daily.

This repo is the Next.js App Router scaffold for Nia. Feature logic, Coach Nia, and database models come in later prompts.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the example env file and keep secrets on this machine only:

```bash
copy .env.example .env.local
```

On macOS or Linux use `cp .env.example .env.local`.

3. Fill `.env.local` with your own keys. Do not commit `.env`, `.env.local`, or any file that contains secrets.

4. Generate the Prisma client:

```bash
npx prisma generate
```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string for Prisma. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key used by the browser. |
| `CLERK_SECRET_KEY` | Clerk secret key used on the server. |
| `CLERK_WEBHOOK_SECRET` | Verifies Clerk webhook payloads. |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob read/write token for user uploads. |
| `MSINGI_API_KEY` | MsingiAI Sauti key for speech transcription. |
| `LLM_API_KEY` | API key for Coach Nia chat completions. |
| `LLM_MODEL` | Model name used by the LLM provider. |
| `NEXT_PUBLIC_APP_URL` | Public app URL, for example `http://localhost:3000`. |
| `CRON_SECRET` | Bearer secret required by `/api/cron/*` routes. |
| `JOURNAL_ENCRYPTION_KEY` | AES-256-GCM key for journal text at rest. |

Until Clerk keys are present, sign-in and sign-up routes still load as placeholders.

## Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run lint
npm run build
npm start
```

## Routes in this scaffold

- `/` landing placeholder
- `/sign-in`, `/sign-up`
- `/onboarding`
- `/plan/mood-board`, `/plan/goals`, `/plan/share`, `/plan/[shareId]`
- `/today`, `/journal`, `/review`, `/settings`
- `/api/webhooks/clerk`
- `/api/cron/reminders`, `/api/cron/weekly-review`
