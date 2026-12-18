/** Each pattern pairs a walk-through with an independent question. */
export type Pattern = [
  name: string,
  method: string,
  example: string,
  solution: string,
  question: string,
  answer: string,
  shortcut: string,
];

export type Topic = {
  /** Stable within the syllabus. Keep patterns in order and append new ones. */
  id: string;
  name: string;
  patterns: Pattern[];
};
