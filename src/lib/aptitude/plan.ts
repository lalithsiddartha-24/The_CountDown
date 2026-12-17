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
  lesson?: { method: string; example: string; solution: string };
};

function section(name: string, topics: Topic[]) {
  return {
    name,
    topics: topics.map(({ id, name, patterns }) => ({
      id,
      name,
      items: patterns.map(([title, method, example, solution, question, answer], i): Exercise => ({
        key: `${id}:${i}`, topic: name, title, lesson: { method, example, solution }, question, answer,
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

/** Six one-hour lessons, then a closed-book review. Keep section boundaries intact. */
function schedule() {
  const days: Session[] = [];
  let recent: Exercise[] = [];
  for (const section of sections) {
    const lessons = section.topics.flatMap((t) => t.items);
    for (let i = 0; i < lessons.length;) {
      if (days.length % 7 === 6) {
        // Sample across the entire week. Re-solve worked examples without the hints.
        const items = Array.from({ length: 8 }, (_, index) => {
          const item = recent[Math.floor(index * recent.length / 8)];
          return {
            key: "review:" + item.key,
            title: item.topic,
            topic: item.topic,
            question: item.lesson!.example,
            answer: item.lesson!.solution,
          };
        });
        days.push({ day: days.length + 1, kind: "review", section: "Weekly review", title: `Week ${(days.length + 1) / 7} recap`, items });
        recent = [];
      }
      // Split a final group of five into three and two instead of leaving one.
      const items = lessons.slice(i, i + (lessons.length - i === 5 ? 3 : 4));
      const title = [...new Set(items.map((item) => item.topic))].join(" + ");
      days.push({ day: days.length + 1, kind: "study", section: section.name, title, items });
      recent.push(...items);
      i += items.length;
    }
  }
  days.push({
    day: days.length + 1,
    kind: "mock",
    section: "All seven sections",
    title: "Placement mock",
    items: mock.map(([topic, question, answer], i) => ({ key: `mock:${i}`, title: topic, topic, question, answer })),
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
