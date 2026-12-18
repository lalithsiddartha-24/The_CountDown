import { addDays, dayKey, daysBetween, deadline, parseKey } from "./dates";
import { activity, pillars } from "./pace";
import type { DayLog, PrepData } from "./types";

/** CSS colour token per pillar (see globals.css). */
export const PILLAR_COLOR = {
  coding: "var(--chart-1)",
  apt: "var(--chart-2)",
  cs: "var(--chart-3)",
  learn: "var(--chart-5)",
  proj: "var(--chart-4)",
} as const;

/** Overall completion: the average of the pillars' completion, 0–100. */
export function overall(d: PrepData, now: Date) {
  const ps = pillars(d, now);
  const done = ps.reduce((s, p) => s + p.done / p.total, 0) / ps.length;
  const pace = ps.reduce((s, p) => s + p.expected / p.total, 0) / ps.length;
  return { done: done * 100, pace: pace * 100 };
}

const LOG_FIELD = { coding: "c", apt: "a", cs: "s", learn: "l", proj: "p" } as const;

/**
 * Day-by-day completion from the start date to today, rebuilt from the log:
 * the total on day X is today's total minus what was logged after X.
 * Typed corrections aren't in the log, so early days are an estimate.
 */
export function history(d: PrepData, now: Date) {
  const ps = pillars(d, now);
  const start = parseKey(d.start);
  const days = Math.max(0, daysBetween(start, now));
  const span = Math.max(1, daysBetween(start, deadline()));

  // Running "logged after this day" totals, walking backwards from today.
  const after = { coding: 0, apt: 0, cs: 0, learn: 0, proj: 0 };
  const rows: { date: string; actual: number; pace: number }[] = [];
  for (let i = days; i >= 0; i--) {
    const day = addDays(start, i);
    const pct =
      ps.reduce((s, p) => s + Math.max(0, p.done - after[p.id]) / p.total, 0) / ps.length;
    rows.push({ date: dayKey(day), actual: round(pct * 100), pace: round((i / span) * 100) });
    const e = d.log[dayKey(day)];
    if (e) for (const p of ps) {
      const field = p.id === "apt" && d.aptitude.start ? "r" : p.id === "cs" && d.core.start ? "theory" : LOG_FIELD[p.id];
      after[p.id] += e[field] ?? 0;
    }
  }
  return rows.reverse();
}

/** Items logged in the last 7 days (including today), and the combined weekly need. */
export function thisWeek(d: PrepData, now: Date) {
  let n = 0;
  for (let i = 0; i < 7; i++) n += activity(d.log[dayKey(addDays(now, -i))]);
  const need = pillars(d, now).reduce((s, p) => s + p.perWeek, 0);
  return { done: n, need };
}

export const items = (e?: DayLog) =>
  e ? [e.c && ["coding", e.c], (e.a || e.r) && ["apt", e.a + (e.r ?? 0)], (e.s || e.theory) && ["cs", e.s + (e.theory ?? 0)], e.l && ["learn", e.l], e.p && ["proj", e.p]].filter(Boolean) as [keyof typeof PILLAR_COLOR, number][] : [];

const round = (n: number) => Math.round(n * 10) / 10;
