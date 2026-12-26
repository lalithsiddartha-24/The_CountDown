"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  type CounterId,
  PROJECT_NAMES,
  PROJECTS,
  type ProjectName,
  TOTALS,
} from "@/lib/config";
import { addDays, dayKey } from "@/lib/dates";
import { recordReview, type ReviewSection } from "@/lib/revisions";
import { problems } from "@/lib/dsa";
import { type TrackId, trackOf } from "@/lib/learn";
import type { AptitudeState, DayLog, DsaPace, DsaState, LearnState, PrepData, PromptInputs } from "@/lib/types";

const emptyDay = (): DayLog => ({ c: 0, a: 0, s: 0, p: 0, note: "" });
const emptyProjects = () =>
  Object.fromEntries(
    PROJECT_NAMES.map((n) => [n, PROJECTS[n].map(() => false)]),
  ) as Record<ProjectName, boolean[]>;

const emptyDsa = (): DsaState => ({ sprint: 1, start: null, done: {} });
const emptyAptitude = (): AptitudeState => ({ start: null, done: {}, saved: {} });
const emptyLearn = (): LearnState => ({ track: "roadmap", roadStart: null, start: null, done: {} });

/** Fill in fields that older saved copies (this device or the cloud) don't have. */
export function normalize(d: PrepData): PrepData {
  d.core ??= { start: null, done: {} };
  d.aptitude ??= emptyAptitude();
  if (!d.dsa) d.dsa = emptyDsa();
  d.dsa.done ??= {};
  if (!d.learn) d.learn = emptyLearn();
  d.learn.done ??= {};
  d.learn.track ??= "roadmap";
  d.learn.roadStart ??= null;
  // Projects were replaced: reset ticks when the saved names or lengths don't match.
  const p = (d.projects ?? {}) as Record<string, boolean[]>;
  const same =
    Object.keys(p).length === PROJECT_NAMES.length &&
    PROJECT_NAMES.every((n) => Array.isArray(p[n]) && p[n].length === PROJECTS[n].length);
  if (!same) d.projects = emptyProjects();
  if (d.inputs && !PROJECT_NAMES.includes(d.inputs.project)) d.inputs.project = PROJECT_NAMES[0];
  return d;
}

const defaultInputs: PromptInputs = {
  dsaTopic: "Sliding window",
  dsaProblem: "LC 3 Longest Substring Without Repeating Characters",
  aptTopic: "Time & Work",
  aptLevel: "have done basics",
  csTopic: "",
  project: PROJECT_NAMES[0],
  stuck: "",
};

/** Sample progress so the app opens mid-use. Cleared with "Start with my own numbers". */
export function sampleData(now = new Date()): PrepData {
  const log: Record<string, DayLog> = {};
  const days: [number, number, number, number, number][] = [
    [-6, 2, 1, 1, 0],
    [-5, 3, 0, 1, 1],
    [-4, 2, 1, 0, 0],
    [-3, 0, 0, 2, 0],
    [-2, 3, 0, 1, 0],
    [-1, 2, 0, 1, 0],
  ];
  for (const [o, c, a, s, p] of days)
    log[dayKey(addDays(now, o))] = { c, a, s, p, note: "" };
  const projects = emptyProjects();
  projects[PROJECT_NAMES[0]][0] = true;
  // Sprint started 4 days ago, 7 of the first 8 problems solved.
  const dsaDone: Record<string, string> = {};
  problems
    .slice(0, 7)
    .forEach((pr, i) => (dsaDone[pr.key] = dayKey(addDays(now, -4 + Math.floor(i / 2)))));
  return {
    version: 1,
    sample: true,
    start: dayKey(addDays(now, -20)),
    counts: { coding: 12, apt: 2, cs: 7 },
    core: { start: null, done: {} },
    projects,
    leftOff: { problem: "LC 238 Product of Array Except Self", topic: "DBMS: 2NF vs 3NF" },
    today: { free: "5 PM–11 PM", breaks: "dinner 8–9 PM", special: "nothing" },
    inputs: defaultInputs,
    log,
    aptitude: emptyAptitude(),
    dsa: { sprint: 1, start: dayKey(addDays(now, -4)), done: dsaDone },
    // Roadmap started 2 days ago, first day done.
    learn: {
      track: "roadmap",
      roadStart: dayKey(addDays(now, -2)),
      start: null,
      done: Object.fromEntries([0, 1, 2, 3].map((i) => [`r1.3-${i}`, dayKey(addDays(now, -2))])),
    },
  };
}

export function freshData(now = new Date()): PrepData {
  return {
    ...sampleData(now),
    sample: false,
    start: dayKey(now),
    counts: { coding: 0, apt: 0, cs: 0 },
    projects: emptyProjects(),
    leftOff: { problem: "", topic: "" },
    today: { free: "", breaks: "", special: "nothing" },
    log: {},
    dsa: emptyDsa(),
    learn: emptyLearn(),
  };
}

const LOG_KEY: Record<CounterId, "c" | "a" | "s"> = { coding: "c", apt: "a", cs: "s" };

type State = {
  data: PrepData;
  history: string[];
  /** +1 / −1 on a counter; also counts towards today's log. */
  bump: (id: CounterId, by: 1 | -1) => void;
  /** Correct a total without logging it. */
  setCount: (id: CounterId, value: number) => void;
  toggleMilestone: (project: ProjectName, index: number) => void;
  /** Tick an A2Z problem on/off; ticking logs it for today. */
  toggleProblem: (key: string, label: string) => void;
  review: (section: ReviewSection, key: string, undo?: boolean) => void;
  setDsaPace: (pace: DsaPace) => void;
  /** Tick a learning task on/off; ticking logs it for today. */
  toggleLearnTask: (key: string) => void;
  startAptitude: (day: string) => void;
  toggleExercise: (key: string) => void;
  toggleSaved: (key: string) => void;
  /** Set the first day of the active learning plan ("yyyy-mm-dd"); can be in the future. */
  startLearning: (day: string) => void;
  /** Choose which learning plan to follow. Ticks and dates in both are kept. */
  setTrack: (track: TrackId) => void;
  toggleTheory: (id: string) => void;
  setField: <K extends "leftOff" | "today">(group: K, key: keyof PrepData[K], value: string) => void;
  setNote: (note: string) => void;
  setInput: <K extends keyof PromptInputs>(key: K, value: PromptInputs[K]) => void;
  startFresh: () => void;
  undo: () => void;
  /** Replace everything with a copy from the cloud (no undo step, keeps its timestamp). */
  replaceData: (d: PrepData) => void;
};

const clone = (d: PrepData): PrepData => structuredClone(d);

export const usePrep = create<State>()(
  persist(
    (set, get) => {
      /** Apply a change, keeping a snapshot for undo. */
      const change = (fn: (d: PrepData) => void, undoable = true) => {
        const { data, history } = get();
        const next = clone(data);
        fn(next);
        next.updatedAt = Date.now();
        set({
          data: next,
          history: undoable ? [...history.slice(-29), JSON.stringify(data)] : history,
        });
      };
      const today = (d: PrepData) => (d.log[dayKey(new Date())] ??= emptyDay());

      return {
        data: sampleData(),
        history: [],
        bump: (id, by) =>
          change((d) => {
            const v = d.counts[id] + by;
            if (v < 0 || v > TOTALS[id]) return;
            d.counts[id] = v;
            const e = today(d);
            e[LOG_KEY[id]] = Math.max(0, e[LOG_KEY[id]] + by);
          }),
        setCount: (id, value) =>
          change((d) => {
            d.counts[id] = Math.max(0, Math.min(TOTALS[id], Math.round(value) || 0));
          }),
        toggleMilestone: (project, index) =>
          change((d) => {
            const on = !d.projects[project][index];
            d.projects[project][index] = on;
            const e = today(d);
            e.p = Math.max(0, e.p + (on ? 1 : -1));
          }),
        review: (section, key, undo) =>
          change((d) => recordReview(d[section], key, new Date(), undo)),
        toggleProblem: (key, label) =>
          change((d) => {
            const t = dayKey(new Date());
            const was = d.dsa.done[key];
            const e = today(d);
            if (was) {
              delete d.dsa.done[key];
              delete d.dsa.reviews?.[key];
              if (was === t) e.c = Math.max(0, e.c - 1); // only undo today's log
            } else {
              d.dsa.start ??= t;
              d.dsa.done[key] = t;
              e.c += 1;
              d.leftOff.problem = label;
            }
            d.counts.coding = Object.keys(d.dsa.done).length;
          }),
        setDsaPace: (pace) => change((d) => void (d.dsa.pace = pace)),
        startAptitude: (day) => change((d) => void (d.aptitude.start = day)),
        toggleExercise: (key) =>
          change((d) => {
            const { aptitude } = d;
            const previous = aptitude.done[key];
            if (previous) {
              delete aptitude.done[key];
              // A correction belongs to the day the exercise was originally logged.
              const e = d.log[previous];
              if (e?.r) e.r--;
            } else {
              const date = dayKey(new Date());
              aptitude.start ??= date;
              aptitude.done[key] = date;
              const e = today(d);
              e.r = (e.r ?? 0) + 1;
            }
          }),
        toggleSaved: (key) =>
          change((d) => {
            if (d.aptitude.saved[key]) delete d.aptitude.saved[key];
            else d.aptitude.saved[key] = true;
          }),
        toggleLearnTask: (key) =>
          change((d) => {
            const t = dayKey(new Date());
            const was = d.learn.done[key];
            const e = today(d);
            if (was) {
              delete d.learn.done[key];
              delete d.learn.reviews?.[key];
              if (was === t) e.l = Math.max(0, (e.l ?? 0) - 1);
            } else {
              d.learn.done[key] = t;
              e.l = (e.l ?? 0) + 1;
            }
          }),
        startLearning: (day) =>
          change((d) => {
            if (trackOf(d.learn).id === "roadmap") d.learn.roadStart = day;
            else d.learn.start = day;
          }),
        setTrack: (track) => change((d) => void (d.learn.track = track)),
        toggleTheory: (id) =>
          change((d) => {
            const previous = d.core.done[id];
            if (previous) {
              delete d.core.done[id];
              const entry = d.log[previous];
              if (entry?.theory) entry.theory--;
            } else {
              const date = dayKey(new Date());
              d.core.start ??= date;
              d.core.done[id] = date;
              const entry = today(d);
              entry.theory = (entry.theory ?? 0) + 1;
            }
          }),
        setField: (group, key, value) =>
          change((d) => {
            (d[group] as Record<string, string>)[key as string] = value;
          }, false),
        setNote: (note) => change((d) => void (today(d).note = note), false),
        setInput: (key, value) => change((d) => void (d.inputs[key] = value), false),
        startFresh: () => change((d) => Object.assign(d, freshData())),
        undo: () => {
          const { history } = get();
          const last = history.at(-1);
          if (last) set({ data: { ...JSON.parse(last), updatedAt: Date.now() }, history: history.slice(0, -1) });
        },
        replaceData: (d) => set({ data: normalize(structuredClone(d)), history: [] }),
      };
    },
    {
      name: "placement-prep",
      version: 7,
      // v6 tracked CS manually and has no per-lesson completion data.
      // v1 copies have no DSA sprint; v2 copies have no learning plan and the old projects; v3 copies have no roadmap;
      // v4 copies have the previous projects. v5 copies only have the manual aptitude counter.
      migrate: (persisted) => {
        const s = persisted as { data?: PrepData };
        if (s?.data) normalize(s.data);
        return s as { data: PrepData };
      },
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ data: s.data }),
      // Read localStorage only after mount, so the server HTML and first client render match.
      skipHydration: true,
    },
  ),
);
