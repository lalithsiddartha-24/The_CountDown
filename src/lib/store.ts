"use client";

import { useSyncExternalStore } from "react";
import { APTITUDE_SPRINT } from "./aptitude-sprint";
import {
  CS_SUBJECTS,
  DSA_PATTERNS,
  PILLARS,
  PROJECT_MILESTONES,
  type CsSubject,
  type PillarId,
} from "./config";
import { CS_TOPICS } from "./cs-curriculum";
import { dayKey } from "./dates";

export type Counts = Record<PillarId, number>;
export type AppView = "overview" | "cs" | "roadmap" | "prompts";
export type RoadmapTab = "aptitude" | "dsa" | "projects";

export interface AppState {
  start: string;
  aptStart: string;
  counts: Counts;
  csSubject: CsSubject;
  project: string;
  milestone: string;
  leftOff: { problem: string; topic: string; step: string };
  log: Record<string, Partial<Counts>>;
  inputs: Record<string, string>;
  tab: string;
  view: AppView;
  roadmapTab: RoadmapTab;
  completedCs: string[];
  completedApt: string[];
  completedProjects: string[];
  dsaCounts: Record<string, number>;
}

const STORE_KEY = "the-count-starts-v1";

function defaultDsaCounts(): Record<string, number> {
  return Object.fromEntries(DSA_PATTERNS.map((p) => [p.id, 0]));
}

function defaultState(): AppState {
  const today = dayKey(new Date());
  return {
    start: today,
    aptStart: today,
    counts: { coding: 0, aptitude: 0, cs: 0, projects: 0 },
    csSubject: "DBMS",
    project: "Notes RAG",
    milestone: PROJECT_MILESTONES[0].title,
    leftOff: { problem: "", topic: "", step: "" },
    log: {},
    inputs: {},
    tab: "planner",
    view: "overview",
    roadmapTab: "aptitude",
    completedCs: [],
    completedApt: [],
    completedProjects: [],
    dsaCounts: defaultDsaCounts(),
  };
}

// ---------- localStorage-backed store ----------
let cache: AppState | null = null;
const listeners = new Set<() => void>();

function normalizeCsSubject(subj: string | undefined): CsSubject {
  if (subj && (CS_SUBJECTS as readonly string[]).includes(subj)) {
    return subj as CsSubject;
  }
  return "DBMS";
}

function seedIds(existing: string[] | undefined, count: number, allIds: string[]): string[] {
  const valid = new Set(allIds);
  if (existing) return existing.filter((id) => valid.has(id));
  return allIds.slice(0, Math.min(Math.max(0, count), allIds.length));
}

function seedDsaCounts(existing: Record<string, number> | undefined, legacyTotal: number): Record<string, number> {
  const map = defaultDsaCounts();
  if (existing) {
    for (const p of DSA_PATTERNS) {
      map[p.id] = Math.min(p.target, Math.max(0, existing[p.id] ?? 0));
    }
    return map;
  }
  let rem = Math.max(0, legacyTotal);
  for (const p of DSA_PATTERNS) {
    const take = Math.min(p.target, rem);
    map[p.id] = take;
    rem -= take;
  }
  return map;
}

function load(): AppState {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<AppState>;
      const rawCounts = { ...base.counts, ...saved.counts };
      const completedCs = seedIds(
        saved.completedCs,
        rawCounts.cs,
        CS_TOPICS.map((t) => t.id)
      );
      const completedApt = seedIds(
        saved.completedApt,
        rawCounts.aptitude,
        APTITUDE_SPRINT.map((d) => d.id)
      );
      const completedProjects = seedIds(
        saved.completedProjects,
        rawCounts.projects,
        PROJECT_MILESTONES.map((m) => m.id)
      );
      const dsaCounts = seedDsaCounts(saved.dsaCounts, rawCounts.coding);
      const codingTotal = Object.values(dsaCounts).reduce((a, b) => a + b, 0);

      return {
        ...base,
        ...saved,
        aptStart: saved.aptStart || saved.start || base.aptStart,
        csSubject: normalizeCsSubject(saved.csSubject),
        leftOff: { ...base.leftOff, ...saved.leftOff },
        completedCs,
        completedApt,
        completedProjects,
        dsaCounts,
        counts: {
          coding: codingTotal,
          aptitude: completedApt.length,
          cs: completedCs.length,
          projects: completedProjects.length,
        },
      };
    }
  } catch {
    /* corrupted storage: start fresh */
  }
  return base;
}

function getSnapshot(): AppState {
  if (!cache) cache = load();
  return cache;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORE_KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function update(fn: (s: AppState) => AppState) {
  cache = fn(getSnapshot());
  localStorage.setItem(STORE_KEY, JSON.stringify(cache));
  listeners.forEach((l) => l());
}

export function resetAll() {
  localStorage.removeItem(STORE_KEY);
  cache = defaultState();
  listeners.forEach((l) => l());
}

/** Returns null during server render and hydration, then the saved state. */
export function useAppState(): AppState | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

// ---------- helpers ----------
function applyLogDelta(log: AppState["log"], today: string, id: PillarId, delta: number): AppState["log"] {
  if (!delta) return log;
  const day = log[today] ?? {};
  const nextVal = Math.max(0, (day[id] ?? 0) + delta);
  return { ...log, [today]: { ...day, [id]: nextVal } };
}

function toggleList(list: string[], id: string): { next: string[]; delta: number } {
  if (list.includes(id)) {
    return { next: list.filter((x) => x !== id), delta: -1 };
  }
  return { next: [...list, id], delta: 1 };
}

function nextProjectMeta(completed: string[]): { project: string; milestone: string } {
  const done = new Set(completed);
  const next = PROJECT_MILESTONES.find((m) => !done.has(m.id)) ?? PROJECT_MILESTONES[PROJECT_MILESTONES.length - 1];
  return { project: next.project, milestone: next.title };
}

// ---------- actions ----------
export function toggleCsTopic(id: string, today: string) {
  update((s) => {
    const { next, delta } = toggleList(s.completedCs, id);
    const topic = CS_TOPICS.find((t) => t.id === id);
    return {
      ...s,
      completedCs: next,
      csSubject: topic && delta > 0 ? topic.subject : s.csSubject,
      counts: { ...s.counts, cs: next.length },
      log: applyLogDelta(s.log, today, "cs", delta),
    };
  });
}

export function toggleAptDay(id: string, today: string) {
  update((s) => {
    const { next, delta } = toggleList(s.completedApt, id);
    return {
      ...s,
      completedApt: next,
      counts: { ...s.counts, aptitude: next.length },
      log: applyLogDelta(s.log, today, "aptitude", delta),
    };
  });
}

export function toggleProjectMilestone(id: string, today: string) {
  update((s) => {
    const { next, delta } = toggleList(s.completedProjects, id);
    const meta = nextProjectMeta(next);
    return {
      ...s,
      completedProjects: next,
      project: meta.project,
      milestone: meta.milestone,
      counts: { ...s.counts, projects: next.length },
      log: applyLogDelta(s.log, today, "projects", delta),
    };
  });
}

export function bumpDsaPattern(patternId: string, step: number, today: string) {
  update((s) => {
    const pattern = DSA_PATTERNS.find((p) => p.id === patternId);
    if (!pattern) return s;
    const prev = s.dsaCounts[patternId] ?? 0;
    const next = Math.min(pattern.target, Math.max(0, prev + step));
    const delta = next - prev;
    if (!delta) return s;
    const dsaCounts = { ...s.dsaCounts, [patternId]: next };
    const total = Object.values(dsaCounts).reduce((a, b) => a + b, 0);
    return {
      ...s,
      dsaCounts,
      counts: { ...s.counts, coding: total },
      log: applyLogDelta(s.log, today, "coding", delta),
    };
  });
}

/** Quick +1/-1 on Overview pillar cards, synchronized with underlying structured lists. */
export function bump(id: PillarId, step: number, today: string) {
  if (step === 0) return;
  update((s) => {
    if (id === "cs") {
      const doneSet = new Set(s.completedCs);
      if (step > 0) {
        const nextTopic = CS_TOPICS.find((t) => !doneSet.has(t.id));
        if (!nextTopic) return s;
        const next = [...s.completedCs, nextTopic.id];
        return {
          ...s,
          completedCs: next,
          csSubject: nextTopic.subject,
          counts: { ...s.counts, cs: next.length },
          log: applyLogDelta(s.log, today, "cs", 1),
        };
      }
      if (!s.completedCs.length) return s;
      const next = s.completedCs.slice(0, -1);
      return {
        ...s,
        completedCs: next,
        counts: { ...s.counts, cs: next.length },
        log: applyLogDelta(s.log, today, "cs", -1),
      };
    }

    if (id === "aptitude") {
      const doneSet = new Set(s.completedApt);
      if (step > 0) {
        const nextDay = APTITUDE_SPRINT.find((d) => !doneSet.has(d.id));
        if (!nextDay) return s;
        const next = [...s.completedApt, nextDay.id];
        return {
          ...s,
          completedApt: next,
          counts: { ...s.counts, aptitude: next.length },
          log: applyLogDelta(s.log, today, "aptitude", 1),
        };
      }
      if (!s.completedApt.length) return s;
      const next = s.completedApt.slice(0, -1);
      return {
        ...s,
        completedApt: next,
        counts: { ...s.counts, aptitude: next.length },
        log: applyLogDelta(s.log, today, "aptitude", -1),
      };
    }

    if (id === "projects") {
      const doneSet = new Set(s.completedProjects);
      if (step > 0) {
        const nextMs = PROJECT_MILESTONES.find((m) => !doneSet.has(m.id));
        if (!nextMs) return s;
        const next = [...s.completedProjects, nextMs.id];
        const meta = nextProjectMeta(next);
        return {
          ...s,
          completedProjects: next,
          project: meta.project,
          milestone: meta.milestone,
          counts: { ...s.counts, projects: next.length },
          log: applyLogDelta(s.log, today, "projects", 1),
        };
      }
      if (!s.completedProjects.length) return s;
      const next = s.completedProjects.slice(0, -1);
      const meta = nextProjectMeta(next);
      return {
        ...s,
        completedProjects: next,
        project: meta.project,
        milestone: meta.milestone,
        counts: { ...s.counts, projects: next.length },
        log: applyLogDelta(s.log, today, "projects", -1),
      };
    }

    // coding: increment/decrement first available pattern
    const totalCap = PILLARS.find((p) => p.id === "coding")!.total;
    const dsaCounts = { ...s.dsaCounts };
    if (step > 0) {
      const target = DSA_PATTERNS.find((p) => (dsaCounts[p.id] ?? 0) < p.target);
      if (!target) return s;
      dsaCounts[target.id] = (dsaCounts[target.id] ?? 0) + 1;
      const nextTotal = Math.min(totalCap, s.counts.coding + 1);
      return {
        ...s,
        dsaCounts,
        counts: { ...s.counts, coding: nextTotal },
        log: applyLogDelta(s.log, today, "coding", 1),
      };
    }
    const target = [...DSA_PATTERNS].reverse().find((p) => (dsaCounts[p.id] ?? 0) > 0);
    if (!target) return s;
    dsaCounts[target.id] = (dsaCounts[target.id] ?? 0) - 1;
    const nextTotal = Math.max(0, s.counts.coding - 1);
    return {
      ...s,
      dsaCounts,
      counts: { ...s.counts, coding: nextTotal },
      log: applyLogDelta(s.log, today, "coding", -1),
    };
  });
}

export const setField = <K extends keyof AppState>(key: K, value: AppState[K]) =>
  update((s) => ({ ...s, [key]: value }));

export const setLeftOff = (key: keyof AppState["leftOff"], value: string) =>
  update((s) => ({ ...s, leftOff: { ...s.leftOff, [key]: value } }));

export const setInput = (key: string, value: string) =>
  update((s) => ({ ...s, inputs: { ...s.inputs, [key]: value } }));

export const dayTotal = (entry?: Partial<Counts>) =>
  entry ? Object.values(entry).reduce((a, b) => a + Math.max(0, b ?? 0), 0) : 0;
