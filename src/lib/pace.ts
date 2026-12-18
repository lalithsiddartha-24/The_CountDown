import {
  PROJECT_NAMES,
  PROJECT_TOTAL,
  PROJECTS,
  type PillarId,
  type ProjectName,
  TOTALS,
} from "./config";
import { aptitudeStatus, sessions } from "./aptitude/plan";
import { coreStatus } from "./core";
import { daysBetween, deadline, parseKey } from "./dates";
import { sprintStatus } from "./dsa";
import { learnStatus } from "./learn";
import type { DayLog, PrepData } from "./types";

export type Pillar = {
  id: PillarId;
  name: string;
  unit: string;
  done: number;
  total: number;
  /** Where a steady pace from the start date would be by today. */
  expected: number;
  /** done − expected: positive is ahead. */
  gap: number;
  /** How many per week are needed from today to finish on time. */
  perWeek: number;
  behind: boolean;
};

export function nextMilestone(d: PrepData) {
  for (const name of PROJECT_NAMES) {
    const i = d.projects[name].indexOf(false);
    if (i > -1) return { name, index: i, title: PROJECTS[name][i] };
  }
  return null;
}

export function projectStep(d: PrepData, name: ProjectName) {
  const i = d.projects[name].indexOf(false);
  return i < 0
    ? `all ${PROJECTS[name].length} milestones done, polishing`
    : `milestone ${i + 1} of ${PROJECTS[name].length}: ${PROJECTS[name][i]}`;
}

export const milestonesDone = (d: PrepData) =>
  PROJECT_NAMES.reduce((n, p) => n + d.projects[p].filter(Boolean).length, 0);

export function pillars(d: PrepData, now: Date): Pillar[] {
  const start = parseKey(d.start);
  const span = Math.max(1, daysBetween(start, deadline()));
  const elapsed = Math.min(span, Math.max(0, daysBetween(start, now)));
  const daysLeft = Math.max(1, daysBetween(now, deadline()));

  const make = (
    id: PillarId,
    name: string,
    unit: string,
    done: number,
    total: number,
  ): Pillar => {
    const expected = (total * elapsed) / span;
    const gap = done - expected;
    // Projects move in big steps, so allow half a milestone of slack; others one item.
    const slack = id === "proj" ? 0.5 : 1;
    return {
      id,
      name,
      unit,
      done,
      total,
      expected,
      gap,
      perWeek: Math.max(0, total - done) / (daysLeft / 7),
      behind: gap < -slack,
    };
  };

  // Coding follows the DSA sprint plan rather than a steady season-long pace.
  const st = sprintStatus(d.dsa, now);
  const sprintDaysLeft = st.started ? Math.max(1, st.sprint.days - st.day + 1) : st.sprint.days;
  const coding: Pillar = {
    id: "coding",
    name: "Coding",
    unit: "problems",
    done: st.done,
    total: st.total,
    expected: st.expected,
    gap: st.done - st.expected,
    perWeek: Math.max(0, st.total - st.done) / (sprintDaysLeft / 7),
    behind: st.done - st.expected < -1,
  };

  // Keep old manual totals until the learner chooses the roadmap.
  const apt = aptitudeStatus(d.aptitude, now);
  const aptDaysLeft = Math.max(1, sessions.length - Math.max(1, apt.day) + 1);
  const aptitude: Pillar = d.aptitude.start ? {
    id: "apt",
    name: "Aptitude",
    unit: "exercises",
    done: apt.done,
    total: apt.total,
    expected: apt.expected,
    gap: apt.done - apt.expected,
    perWeek: (apt.total - apt.done) / (aptDaysLeft / 7),
    behind: apt.done < apt.expected,
  } : make("apt", "Aptitude", "topics or mocks", d.counts.apt, TOTALS.apt);

  // Learning follows the active plan; before its first day nothing is expected.
  const ls = learnStatus(d.learn, now);
  const learnDaysLeft = ls.started ? Math.max(1, ls.track.length - Math.max(1, ls.day) + 1) : ls.track.length;
  const learn: Pillar = {
    id: "learn",
    name: "Learning",
    unit: "tasks",
    done: ls.done,
    total: ls.total,
    expected: ls.expected,
    gap: ls.done - ls.expected,
    perWeek: Math.max(0, ls.total - ls.done) / (learnDaysLeft / 7),
    behind: ls.done - ls.expected < -2,
  };

  const core = coreStatus(d.core);
  const cs = d.core.start
    ? make("cs", "Core CS", "lessons", core.completed, core.total)
    : make("cs", "Core CS", "topics", d.counts.cs, TOTALS.cs);
  return [
    coding,
    aptitude,
    cs,
    learn,
    make("proj", "Projects", "milestones", milestonesDone(d), PROJECT_TOTAL),
  ];
}

export const activity = (e?: DayLog) => (e ? e.c + e.a + (e.r ?? 0) + e.s + (e.theory ?? 0) + e.p + (e.l ?? 0) : 0);

/** Consecutive days with logged work, ending today (or yesterday if today is empty). */
export function streak(log: Record<string, DayLog>, now: Date, key: (d: Date) => string) {
  let d = new Date(now);
  if (!activity(log[key(d)])) d.setDate(d.getDate() - 1);
  let n = 0;
  while (activity(log[key(d)])) {
    n++;
    d = new Date(d);
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const round1 = (n: number) => Math.round(n * 10) / 10;
