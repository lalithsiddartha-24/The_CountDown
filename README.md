# The Count Starts

A placement-prep countdown to the campus placement deadline (1 June 2027).
Built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Motion and Lucide icons.
Progress is saved in the browser's localStorage. There is no backend.

## Features

- **Countdown**: days, hours, minutes and seconds, with rolling digit animations.
- **Pillars**: Coding (125), Aptitude (40), CS fundamentals (60), Projects (12 milestones).
  Each has a gradient progress ring with a dot marking today's pace target, an
  On pace / Ahead / Behind status, and "need per day".
- **Tonight's log**: where you left off, today's progress per pillar, a streak, and a 16-week heatmap.
- **Prompt studio**: the daily planner, DSA, aptitude, CS fundamentals, project mentor and
  Sunday mock prompts, filled with your current numbers. Edit, then copy.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000.

## Structure

```
src/
├── app/            layout, page, global styles (glass, spotlight, gradient utilities)
├── components/     dashboard, countdown, pillar-card, progress-ring, tonight-log, prompt-studio
└── lib/            config (deadline, pillars), dates, store (localStorage), clock, pace, prompts
```

The current time and localStorage are read only in the browser through `useSyncExternalStore`
(see `lib/clock.ts` and `lib/store.ts`), so prerendered HTML never contains a stale date.
