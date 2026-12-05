"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  type CounterId,
  PROJECT_NAMES,
  PROJECTS,
  type ProjectName,
  type Subject,
  TOTALS,
} from "@/lib/config";
import { addDays, dayKey } from "@/lib/dates";
import type { DayLog, PrepData, PromptInputs } from "@/lib/types";

const emptyDay = (): DayLog => ({ c: 0, a: 0, s: 0, p: 0, note: "" });
const emptyProjects = () =>
  Object.fromEntries(
    PROJECT_NAMES.map((n) => [n, PROJECTS[n].map(() => false)]),
  ) as Record<ProjectName, boolean[]>;

const defaultInputs: PromptInputs = {
  dsaTopic: "Sliding window",
  dsaProblem: "LC 3 Longest Substring Without Repeating Characters",
  aptTopic: "Time & Work",
  aptLevel: "have done basics",
  csTopic: "Normalization",
  project: "Notes RAG",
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
  projects["Notes RAG"][0] = true;
  return {
    version: 1,
    sample: true,
    start: dayKey(addDays(now, -20)),
    counts: { coding: 12, apt: 2, cs: 7 },
    subject: "DBMS",
    projects,
    leftOff: { problem: "LC 238 Product of Array Except Self", topic: "DBMS: 2NF vs 3NF" },
    today: { free: "5 PM–11 PM", breaks: "dinner 8–9 PM", special: "nothing" },
    inputs: defaultInputs,
    log,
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
  };
}

const LOG_KEY: Record<CounterId, keyof Omit<DayLog, "note">> = { coding: "c", apt: "a", cs: "s" };

type State = {
  data: PrepData;
  history: string[];
  /** +1 / −1 on a counter; also counts towards today's log. */
  bump: (id: CounterId, by: 1 | -1) => void;
  /** Correct a total without logging it. */
  setCount: (id: CounterId, value: number) => void;
  toggleMilestone: (project: ProjectName, index: number) => void;
  setSubject: (s: Subject) => void;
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
        setSubject: (s) => change((d) => void (d.subject = s)),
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
        replaceData: (d) => set({ data: d, history: [] }),
      };
    },
    {
      name: "placement-prep",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ data: s.data }),
      // Read localStorage only after mount, so the server HTML and first client render match.
      skipHydration: true,
    },
  ),
);
