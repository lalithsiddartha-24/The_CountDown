import type { CounterId, ProjectName } from "./config";

/** What got done on one day. Keys: c coding, a manual aptitude, r roadmap exercises, s manual CS, theory CS lessons, p project, l learning tasks. */
export type DayLog = { c: number; a: number; r?: number; s: number; theory?: number; p: number; l?: number; note: string };

export type PromptInputs = {
  dsaTopic: string;
  dsaProblem: string;
  aptTopic: string;
  aptLevel: "beginner" | "have done basics";
  csTopic: string;
  project: ProjectName;
  stuck: string;
};

// Date lists are written on the next review. Older local and cloud saves use two named dates.
export type ReviewHistory = string[] | { first: string; second?: string };

export type DsaPace = { daily: number; change?: { from: string; daily: number } };

/** A2Z progress and legacy sprint completions. */
export type DsaState = {
  /** Legacy sprint id, retained for saved data. */
  sprint: number;
  pace?: DsaPace;
  /** First solve date or previous sprint start. */
  start: string | null;
  /** Problem key (e.g. "lc-1") → day it was solved. */
  done: Record<string, string>;
  reviews?: Record<string, ReviewHistory>;
};

/** Progress through the learning plans (see lib/learn.ts). */
export type LearnState = {
  /** The plan being followed; older saved copies have none and get the roadmap. */
  track?: "roadmap" | "plan45";
  /** First day of the 8-week roadmap ("yyyy-mm-dd"), or null until you pick one. */
  roadStart?: string | null;
  /** Day 1 of the 45-day plan ("yyyy-mm-dd"), or null until you pick one. */
  start: string | null;
  /** Task key ("l3-1" in the 45-day plan, "r1.3-0" in the roadmap) → day it was done. */
  done: Record<string, string>;
  reviews?: Record<string, ReviewHistory>;
};

export type AptitudeState = {
  /** The first tick starts the schedule today unless a date was chosen. */
  start: string | null;
  done: Record<string, string>;
  saved: Record<string, boolean>;
};

export type CoreState = {
  /** Set on the first completed theory lesson. Earlier manual counts stay separate. */
  start: string | null;
  done: Record<string, string>;
};

export type PrepData = {
  version: 1;
  sample: boolean;
  /** Day the plan started ("yyyy-mm-dd"); pace is measured from here. */
  start: string;
  counts: Record<CounterId, number>;
  core: CoreState;
  /** Done flags per project milestone. */
  projects: Record<ProjectName, boolean[]>;
  leftOff: { problem: string; topic: string };
  today: { free: string; breaks: string; special: string };
  inputs: PromptInputs;
  log: Record<string, DayLog>;
  dsa: DsaState;
  aptitude: AptitudeState;
  learn: LearnState;
  /** ms timestamp of the last edit; the newer copy wins when syncing devices. */
  updatedAt?: number;
};
