import { CS_SUBJECTS, DEADLINE, PILLARS, type CsSubject, type Pillar } from "./config";
import { CS_TOPICS } from "./cs-curriculum";
import { DAY_MS, addDays, dayKey, daysBetween, daysLeft, fromKey, startOfDay } from "./dates";
import { dayTotal, type AppState } from "./store";

export type PaceStatus = "on" | "ahead" | "behind" | "done";

export interface Pace {
  done: number;
  expected: number;
  perDay: number;
  daysRemaining: number;
  status: PaceStatus;
}

export function pace(p: Pillar, s: AppState, today: Date): Pace {
  const start = fromKey(p.id === "aptitude" && s.aptStart ? s.aptStart : s.start);
  const targetDate = p.targetDays ? addDays(start, p.targetDays) : DEADLINE;
  const span = Math.max(1, (targetDate.getTime() - start.getTime()) / DAY_MS);
  const elapsed = Math.min(span, Math.max(0, (startOfDay(today).getTime() - start.getTime()) / DAY_MS));
  const expected = (p.total * elapsed) / span;
  const done = s.counts[p.id];
  const left = p.targetDays ? Math.max(0, daysBetween(today, targetDate)) : daysLeft(today);
  const perDay = left > 0 ? Math.max(0, (p.total - done) / left) : Math.max(0, p.total - done);

  let status: PaceStatus = "on";
  if (done >= p.total) status = "done";
  else if (done < Math.floor(expected)) status = "behind";
  else if (done > Math.ceil(expected)) status = "ahead";
  return { done, expected, perDay, daysRemaining: left, status };
}

export const behindPillars = (s: AppState, today: Date) =>
  PILLARS.filter((p) => pace(p, s, today).status === "behind").map((p) => p.name);

export function streak(s: AppState, today: Date) {
  let d = startOfDay(today);
  if (!dayTotal(s.log[dayKey(d)])) d = addDays(d, -1); // today not logged yet doesn't break it
  let n = 0;
  while (dayTotal(s.log[dayKey(d)]) > 0) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** Returns the next uncompleted subject in priority order: DBMS -> OS -> System Design -> CN. */
export function currentPriorityCsSubject(completedCs: string[]): CsSubject {
  const doneSet = new Set(completedCs);
  for (const subj of CS_SUBJECTS) {
    const topics = CS_TOPICS.filter((t) => t.subject === subj);
    if (topics.some((t) => !doneSet.has(t.id))) return subj;
  }
  return CS_SUBJECTS[CS_SUBJECTS.length - 1];
}

export const STATUS_LABEL: Record<PaceStatus, string> = {
  on: "On pace",
  ahead: "Ahead",
  behind: "Behind",
  done: "Done",
};
