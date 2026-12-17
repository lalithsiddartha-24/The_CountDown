import { strict as assert } from "node:assert";
import { test } from "node:test";
import { aptitudeStatus, exercises, patterns, sections, sessions, studyDay, topics } from "../src/lib/aptitude/plan";
import { addDays, dayKey, parseKey } from "../src/lib/dates";
import { activity } from "../src/lib/pace";
import { items } from "../src/lib/stats";
import type { AptitudeState } from "../src/lib/types";

test("every topic has distinct worked and practice questions, with answers", () => {
  assert.equal(sections.length, 7);
  assert.equal(new Set(topics.map((t) => t.id)).size, topics.length);
  for (const topic of topics) {
    assert.ok(topic.items.length >= 3, topic.name);
    assert.equal(new Set(topic.items.map((item) => item.title)).size, topic.items.length);
    for (const item of topic.items) {
      assert.ok(item.lesson);
      const { example, method, solution } = item.lesson;
      for (const field of [example, method, solution, item.title, item.question, item.answer]) {
        assert.ok(field.trim(), item.key);
      }
      assert.notEqual(example, item.question);
    }
  }
});

test("every pattern is scheduled once and every review revisits the preceding six days", () => {
  assert.equal(studyDay.size, exercises.length, "completion keys must be unique");
  assert.deepEqual(sessions.filter((d) => d.kind === "study").flatMap((d) => d.items), patterns);
  for (const [i, session] of sessions.entries()) {
    assert.equal(session.day, i + 1);
    for (const item of session.items) assert.equal(studyDay.get(item.key), session.day);
    if (session.kind === "study") {
      assert.ok(session.items.length >= 2 && session.items.length <= 4);
    } else if (session.kind === "review") {
      assert.equal(session.day % 7, 0);
      assert.equal(session.items.length, 8);
      const recent = sessions.slice(i - 6, i).flatMap((d) => d.items);
      for (const item of session.items) {
        assert.ok(recent.some((x) => x.lesson?.example === item.question && x.lesson?.solution === item.answer));
      }
    }
  }
  const last = sessions.at(-1)!;
  assert.equal(last.kind, "mock");
  assert.equal(last.items.length, 14);
  for (const section of sections) assert.equal(last.items.filter((x) => x.topic === section.name).length, 2);
});

test("calendar includes day one and only expects work from previous dates", () => {
  const start = parseKey("2028-02-28");
  const state: AptitudeState = { start: null, done: {}, saved: {} };
  assert.equal(aptitudeStatus(state, start).focus, 1);
  state.start = dayKey(start);
  const before = aptitudeStatus(state, addDays(start, -1));
  assert.equal(before.today, undefined);
  assert.equal(before.overdue, 0);
  const first = aptitudeStatus(state, start);
  assert.equal(first.expected, 0);
  assert.equal(aptitudeStatus(state, first.end).today?.kind, "mock");
  const tomorrow = parseKey("2028-02-29");
  for (const x of sessions[0].items) state.done[x.key] = state.start;
  assert.equal(aptitudeStatus(state, tomorrow).overdue, 0);
  const third = aptitudeStatus(state, parseKey("2028-03-01"));
  assert.equal(third.catchUp, 2);
  assert.equal(third.overdue, sessions[1].items.length);
  const after = addDays(first.end, 1);
  assert.equal(aptitudeStatus(state, after).focus, 2);
  for (const x of exercises) state.done[x.key] = dayKey(after);
  const finished = aptitudeStatus(state, after);
  assert.equal(finished.overdue, 0);
  assert.equal(finished.done, finished.total);
  assert.equal(finished.expected, finished.total);
});

test("manual logs still contribute to activity alongside roadmap exercises", () => {
  const log = { a: 2, s: 0, c: 0, p: 0, note: "" };
  assert.equal(activity(log), 2);
  assert.equal(activity({ ...log, r: 3 }), 5);
  assert.deepEqual(items({ ...log, r: 3 }), [["apt", 5]]);
});
