# Placement Prep Tracker

Countdown to campus placements (1 June 2027), pace tracking for four pillars
(Coding 125, Aptitude 40, CS fundamentals 60, Projects 12 milestones), a daily
log with a streak grid, and your six coach prompts filled in from your numbers.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (theme tokens in `src/app/globals.css`, light and dark)
- Zustand with `persist` (saves to localStorage) + one-step-at-a-time undo
- Motion for the progress-bar animation, Lucide for icons

## Where things live

| Path | What it is |
| --- | --- |
| `src/lib/config.ts` | Deadline, targets, CS subjects, project milestones: edit these to change goals |
| `src/lib/pace.ts` | Pace maths: expected-by-today, ahead/behind, per-week need, streak |
| `src/lib/prompts.ts` | The six coach prompts, filled from your data |
| `src/store/usePrep.ts` | All state and actions (bump, toggle milestone, undo, start fresh) |
| `src/components/` | TopCards (countdown, level, streak, focus), Pillars (rings + roadmap), TodayPanel, PromptStudio, AccountMenu |
| `src/lib/sync.ts`, `src/lib/supabase/` | Supabase clients and cloud sync |

## How pace works

From your start date to the deadline, each pillar should grow in a straight
line. "Pace says X by today" is `total × days elapsed ÷ total days`. You're
"behind" when you're more than 1 item under (half a milestone for projects).

## Sign-in and sync (Supabase)

Without Supabase keys the app runs offline-only, saving to this browser. To sync across devices:

1. Create a free project at https://supabase.com.
2. **SQL Editor → New query**: paste [`supabase/migrations/001_prep_state.sql`](supabase/migrations/001_prep_state.sql) and run it. It creates the `prep_state` table, row-level security (each user sees only their own row) and turns on realtime.
3. Copy `.env.local.example` to `.env.local` and fill in the project URL and publishable key (**Project Settings → API**).
4. **Authentication → URL Configuration**: set Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to Redirect URLs. Add your Vercel URL's `/auth/callback` too when you deploy.
5. Optional, for the Google button: **Authentication → Providers → Google**, paste a Google OAuth client ID and secret.
6. Restart `npm run dev`.

How sync works (`src/lib/sync.ts`):

- On sign-in it reads your row. Whichever copy was edited more recently (local or cloud) wins; sample numbers never overwrite or get uploaded.
- Each edit is saved locally at once and pushed to Supabase after a 1.2-second pause (or right away when you switch tabs).
- A realtime subscription applies changes made on your other devices live.
- Offline, it keeps working from localStorage and pushes when you're back online.
- `src/proxy.ts` refreshes the login cookie on each request; `src/app/auth/callback/route.ts` finishes magic-link and Google sign-in.
