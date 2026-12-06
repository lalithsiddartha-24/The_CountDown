import type { CounterId, ProjectName, Subject } from "./config";

/** What got done on one day. Keys: c coding, a aptitude, s CS, p project. */
export type DayLog = { c: number; a: number; s: number; p: number; note: string };

export type PromptInputs = {
  dsaTopic: string;
  dsaProblem: string;
  aptTopic: string;
  aptLevel: "beginner" | "have done basics";
  csTopic: string;
  project: ProjectName;
  stuck: string;
};

/** Progress through the DSA sprints (see lib/dsa.ts). */
export type DsaState = {
  /** Current sprint id. */
  sprint: number;
  /** Day the sprint started ("yyyy-mm-dd"), or null until you press Start. */
  start: string | null;
  /** Problem key (e.g. "lc-1") → day it was solved. */
  done: Record<string, string>;
};

export type PrepData = {
  version: 1;
  sample: boolean;
  /** Day the plan started ("yyyy-mm-dd"); pace is measured from here. */
  start: string;
  counts: Record<CounterId, number>;
  subject: Subject;
  /** Done flags per project milestone. */
  projects: Record<ProjectName, boolean[]>;
  leftOff: { problem: string; topic: string };
  today: { free: string; breaks: string; special: string };
  inputs: PromptInputs;
  log: Record<string, DayLog>;
  dsa: DsaState;
  /** ms timestamp of the last edit; the newer copy wins when syncing devices. */
  updatedAt?: number;
};
