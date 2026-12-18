# Placement Prep Tracker

Countdown to campus placements (1 June 2027), with one page per area:

- **Today**: one checklist for DSA, aptitude, CS, learning and the next project step.
- **DSA**: a 30-day sprint over 60 LeetCode problems, ordered for TCS CodeVita.
- **Aptitude**: a 49-day placement roadmap with 436 patterns and 594 tracked exercises. Search the syllabus, work through examples, try each question without hints and bookmark tricky problems. See [Aptitude practice](#aptitude-practice).
- **Core CS** follows DBMS → OS → System Design → CN. Each subject has 15 interview lessons. See [Core CS](#core-cs).
- **Learn**: two AI plans; the one you pick drives Today, and ticks in both are kept.
  The *8-week roadmap* (default) starts at week 1 day 3: tool calling, embeddings, RAG, better RAG,
  agentic RAG, MCP, RAG as an MCP server, capstone. Six days a week, each with a deliverable.
  The *45-day plan*: days 1–15 cover LLMs and fine-tuning (LoRA/QLoRA on free Colab),
  days 16–30 RAG (embeddings, pgvector, hybrid search, evaluation), days 31–45 MCP.
  Each day has a few tasks with time estimates and a self-check. You can do it all for free; the page lists what could cost money.
- **Progress**: pace for every pillar, a chart and the daily log.
- **Projects**: the seven projects of the 8-week roadmap, each milestone linked to the days that teach it:
  tool-calling chatbot, vector search pipeline, RAG chatbot, agentic RAG assistant, personal MCP server,
  RAG as an MCP server, and a capstone.
- **Coach**: six prompts filled in from your numbers. The project prompt makes the AI teach each
  concept before writing code, explain every line, and tell you how to test each piece.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run test:aptitude   # check the syllabus, schedule and progress calculations
```

## Aptitude practice

Open **Aptitude** and select **Start today**, or choose a date. Completing your first question also starts the plan. Day 1 uses your local date. You can move the start date without losing progress. If you see sample data, choose **Start with my own numbers** on Today before beginning.

- Cover 9–12 patterns per study day. Try two 30-minute rounds and allow extra time for unfamiliar topics. Each pattern shows an **Exam shortcut** for a worked example. Expand **Traditional method** to see the concept and calculation. In practice without hints, both stay hidden until you reveal the answer. Use **Show answer** to compare your work and **Mark done** to log it. Typed working is temporary.
- Every eighth day revisits 18–26 examples from the previous seven study days. That gives you 42 study days and six reviews. Finish with a 14-question mock covering all seven sections. The suggested times are a guide for a first pass.
- Use **Browse topics** on mobile or the **Syllabus** panel on desktop to practise any topic. **Mix 10 questions** draws from the full bank. Bookmarks, dates and completions use the same saved state as other plans.
- Once started, Aptitude pace follows scheduled exercises. Earlier manual totals stay separate and the daily activity log keeps past entries. The LeetCode sprint has its own checklist.

## Core CS

Open **Core CS** to resume the first unfinished lesson. Practise explaining, comparing, tracing, diagnosing and designing. Read the example, answer the follow-up aloud and expand it to check your reasoning. **Mark learned** advances to the next unfinished lesson. Browse any subject to revise and use **Mark incomplete** to bring a lesson back into the queue. OOP stays in Aptitude.

Previous manual CS totals stay separate because they do not identify individual lessons. Completing your first lesson switches the progress calculation to the 60-lesson syllabus. Earlier activity stays in your daily log.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (theme tokens in `src/app/globals.css`, light and dark)
- Zustand with `persist` (saves to localStorage) + one-step-at-a-time undo
- Motion for the progress-bar animation, Lucide for icons

## Where things live

| Path | What it is |
| --- | --- |
| `src/lib/config.ts` | Deadline, targets, CS subjects, projects and their milestones: edit these to change goals |
| `src/lib/dsa.ts` | The DSA sprint: problems, concept order, daily plan |
| `src/lib/aptitude/` | Seven syllabus sections, exercise bank, daily plan, review sessions and mock |
| `src/lib/core.ts` | Interview lessons, examples, follow-up answers and subject sequence |
| `src/lib/learn.ts` | The 45-day learning plan, the maths both plans share, and the cost notes |
| `src/lib/roadmap.ts` | The 8-week roadmap: weeks, tasks, deliverables |
| `src/lib/pace.ts` | Pace maths: expected-by-today, ahead/behind, per-week need, streak |
| `src/lib/prompts.ts` | The six coach prompts, filled from your data |
| `src/store/usePrep.ts` | All state and actions (bump, tick problems/tasks/milestones, undo, start fresh) and migration of older saved data |
| `src/app/(app)/` | One route per page: `/`, `/dsa`, `/aptitude`, `/learn`, `/progress`, `/projects`, `/coach` |
| `src/components/` | `pages/` (one component per route), `app/` (cards), `shell/` (sidebar, tabs), `ui/` (shadcn) |
| `src/lib/sync.ts`, `src/lib/supabase/` | Supabase clients and cloud sync |

## How pace works

From your start date to the deadline, each pillar should grow in a straight
line. "Pace says X by today" is `total × days elapsed ÷ total days`. You're
"behind" when you're more than 1 item under (half a milestone for projects).
DSA, the active Aptitude roadmap and Learning follow their own day-by-day plans instead: the target is
everything scheduled before today.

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
