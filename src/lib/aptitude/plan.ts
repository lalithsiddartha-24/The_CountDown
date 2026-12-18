import { addDays, daysBetween, parseKey } from "../dates";
import type { AptitudeState } from "../types";
import { algorithms, complexity } from "./algorithms";
import { mock } from "./mock";
import { oop, programming } from "./programming";
import { quantApplied } from "./quant-applied";
import { quantCore } from "./quant-core";
import { reasoning } from "./reasoning";
import type { Topic } from "./types";
import { verbal } from "./verbal";

export type Exercise = {
  key: string;
  topic: string;
  title: string;
  question: string;
  answer: string;
  shortcut: string;
  lesson?: { method: string; example: string; solution: string };
};

function section(name: string, topics: Topic[]) {
  return {
    name,
    topics: topics.map(({ id, name, patterns }) => ({
      id,
      name,
      items: patterns.map(([title, method, example, solution, question, answer, shortcut], i): Exercise => ({
        key: `${id}:${i}`, topic: name, title, lesson: { method, example, solution }, question, answer, shortcut,
      })),
    })),
  };
}

export const sections = [
  section("Quantitative aptitude", [...quantCore, ...quantApplied]),
  section("Logical reasoning", reasoning),
  section("Verbal ability", verbal),
  section("Programming fundamentals", programming),
  section("Object-oriented programming", oop),
  section("Data structures and algorithms", algorithms),
  section("Complexity", complexity),
];

export const topics = sections.flatMap((s) => s.topics);
export const patterns = topics.flatMap((t) => t.items);

export type Session = {
  day: number;
  kind: "study" | "review" | "mock";
  section: string;
  title: string;
  items: Exercise[];
};

// Preserve the original review questions by ID so saved attempts and bookmarks survive rescheduling.
const reviewKeys = new Set([
  "numbers:0 numbers:3 numbers:6 numbers:9 hcf-lcm:0 hcf-lcm:3 hcf-lcm:6 percentages:1",
  "percentages:4 percentages:7 profit-loss:2 profit-loss:5 interest:0 interest:3 interest:6 ratio-proportion:1",
  "ratio-proportion:4 ratio-proportion:7 ratio-proportion:10 averages:1 averages:4 averages:7 mixtures:2 mixtures:5",
  "ages:1 ages:4 partnership:1 partnership:4 work:2 work:5 pipes:0 pipes:3",
  "speed:0 speed:3 speed:6 boats:0 boats:3 counting:1 counting:4 counting:7",
  "probability:1 probability:4 probability:7 algebra:2 geometry:0 geometry:3 data-interpretation:0 data-interpretation:3",
  "data-interpretation:6 number-series:0 number-series:3 letter-series:0 letter-series:3 coding-decoding:0 coding-decoding:3 blood-relations:0",
  "blood-relations:3 directions:1 directions:4 seating:2 logic-puzzles:0 logic-puzzles:3 syllogisms:1 syllogisms:4",
  "statements:2 data-sufficiency:0 data-sufficiency:3 clocks:1 clocks:4 calendars:2 visual-reasoning:0 visual-reasoning:3",
  "analogies:0 analogies:3 ranking:2 reading:1 reading:4 sentence-correction:0 sentence-correction:3 sentence-correction:6",
  "error-spotting:2 error-spotting:5 fill-blanks:2 synonyms:0 synonyms:3 antonyms:2 para-jumbles:1 para-jumbles:4",
  "sentence-completion:2 sentence-completion:4 idioms-phrases:2 voice:0 voice:3 voice:5 reported-speech:1 reported-speech:4",
  "data-types:0 data-types:3 operators:1 operators:4 conditionals:2 loops:0 loops:3 functions:1",
  "functions:4 recursion:1 recursion:4 pointers:1 pointers:4 memory:2 memory:4 input-output:2",
  "classes:0 classes:3 objects:1 objects:4 constructors:2 inheritance:0 inheritance:3 polymorphism:1",
  "polymorphism:4 encapsulation:1 abstraction:0 abstraction:3 exceptions:1 exceptions:4 arrays:2 arrays:5",
  "sorting:2 sorting:5 searching:2 strings:0 strings:3 stacks:1 stacks:4 queues:2",
  "linked-lists:0 linked-lists:2 hash-tables:0 hash-tables:3 tree-basics:1 tree-basics:4 time-complexity:2 loop-complexity:1",
].flatMap((group) => group.split(" ")));

// 42 study days, balanced within sections. Every eighth day is a closed-book review.
const studyDays = [14, 7, 6, 4, 4, 5, 2];

function schedule() {
  const days: Session[] = [];
  let review: Exercise[] = [];
  for (const [index, section] of sections.entries()) {
    const lessons = section.topics.flatMap((t) => t.items);
    const count = studyDays[index];
    for (let i = 0; i < count; i++) {
      const items = lessons.slice(Math.round(i * lessons.length / count), Math.round((i + 1) * lessons.length / count));
      const title = [...new Set(items.map((item) => item.topic))].join(" · ");
      days.push({ day: days.length + 1, kind: "study", section: section.name, title, items });
      for (const item of items) {
        if (!reviewKeys.has(item.key) || !item.lesson) continue;
        review.push({
          key: "review:" + item.key, title: item.topic, topic: item.topic,
          question: item.lesson.example, answer: item.lesson.solution, shortcut: item.shortcut,
        });
      }
      if (days.length % 8 === 7) {
        days.push({
          day: days.length + 1, kind: "review", section: "Closed-book practice",
          title: "Review " + (days.length + 1) / 8, items: review,
        });
        review = [];
      }
    }
  }
  days.push({
    day: days.length + 1,
    kind: "mock",
    section: "All seven sections",
    title: "Placement mock",
    items: mock.map(([topic, question, answer, shortcut], i) => ({ key: `mock:${i}`, title: topic, topic, question, answer, shortcut })),
  });
  return days;
}

export const sessions = schedule();
export const exercises = sessions.flatMap((d) => d.items);
export const studyDay = new Map(sessions.flatMap((d) => d.items.map((item) => [item.key, d.day] as const)));

export function completed(items: Exercise[], state: AptitudeState) {
  return items.filter((item) => state.done[item.key]).length;
}

export function aptitudeStatus(state: AptitudeState, now: Date) {
  const start = state.start ? parseKey(state.start) : now;
  const day = daysBetween(start, now) + 1;
  const before = sessions.filter((s) => s.day < day).flatMap((s) => s.items);
  const overdue = before.filter((item) => !state.done[item.key]);
  const today = sessions.find((s) => s.day === day);
  const catchUp = overdue.length ? studyDay.get(overdue[0].key) : undefined;
  return {
    start,
    end: addDays(start, sessions.length - 1),
    day,
    today,
    catchUp,
    overdue: overdue.length,
    expected: before.length,
    done: completed(exercises, state),
    total: exercises.length,
    focus: today?.day ?? catchUp ?? (day < 1 ? 1 : sessions.length),
  };
}
