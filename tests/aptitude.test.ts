import { strict as assert } from "node:assert";
import { test } from "node:test";
import { aptitudeStatus, exercises, patterns, sections, sessions, studyDay, topics } from "../src/lib/aptitude/plan";
import { PROJECT_NAMES, PROJECTS, SUBJECTS } from "../src/lib/config";
import { coreStatus, courses, lessons } from "../src/lib/core";
import { addDays, countdownParts, dayKey, deadline, parseKey } from "../src/lib/dates";
import { activity, pillars, streak } from "../src/lib/pace";
import { history, items, thisWeek } from "../src/lib/stats";
import type { AptitudeState, CoreState, PrepData } from "../src/lib/types";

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

test("every pattern is scheduled once and every review revisits the preceding seven study days", () => {
  assert.equal(sessions.length, 49);
  assert.equal(patterns.length, 436);
  assert.equal(exercises.length, 594);
  assert.equal(studyDay.size, exercises.length, "completion keys must be unique");
  assert.deepEqual(sessions.filter((d) => d.kind === "study").flatMap((d) => d.items), patterns);
  for (const [i, session] of sessions.entries()) {
    assert.equal(session.day, i + 1);
    for (const item of session.items) assert.equal(studyDay.get(item.key), session.day);
    if (session.kind === "study") {
      assert.ok(session.items.length >= 9 && session.items.length <= 12);
    } else if (session.kind === "review") {
      assert.equal(session.day % 8, 0);
      assert.ok(session.items.length > 0);
      const recent = sessions.slice(i - 7, i).flatMap((d) => d.items);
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

test("Core CS has four ordered subjects and unique, complete interview lessons", () => {
  assert.deepEqual(SUBJECTS, ["DBMS", "OS", "System Design", "CN"]);
  assert.deepEqual(courses.map((c) => c.subject), SUBJECTS);
  assert.equal(lessons.length, 60);
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
  for (const course of courses) {
    assert.equal(course.lessons.length, 15);
    for (const lesson of course.lessons) {
      assert.equal(lesson.subject, course.subject);
      for (const field of Object.values(lesson)) assert.ok(field.trim(), lesson.id);
      assert.notEqual(lesson.question, lesson.followUp);
    }
  }
});

test("Core CS advances through prerequisites and resumes reopened lessons", () => {
  const state: CoreState = { start: null, done: {} };
  const date = "2027-01-11";
  assert.equal(coreStatus(state).next?.id, "relations");
  const preview = courses[2].lessons[0];
  state.start = date;
  state.done[preview.id] = date;
  let completed = 1;
  for (const course of courses) {
    for (const lesson of course.lessons) {
      if (lesson.id === preview.id) continue;
      const status = coreStatus(state);
      assert.equal(status.subject, course.subject);
      assert.equal(status.next?.id, lesson.id);
      assert.equal(status.completed, completed);
      state.done[lesson.id] = date;
      completed++;
    }
  }
  const finished = coreStatus(state);
  assert.equal(finished.next, undefined);
  assert.equal(finished.completed, finished.total);
  assert.equal(finished.total, lessons.length);
  delete state.done[preview.id];
  assert.equal(coreStatus(state).next?.id, preview.id);
  assert.equal(coreStatus(state).subject, "System Design");
  assert.equal(coreStatus(state).completed, lessons.length - 1);
  state.done[preview.id] = "2027-01-12";
  assert.equal(coreStatus(state).next, undefined);
});

test("Core CS history follows lesson dates while activity keeps earlier manual work", () => {
  const start = "2027-01-11";
  const second = "2027-01-12";
  const third = "2027-01-13";
  const now = parseKey(third);
  const manual = { a: 0, s: 2, c: 0, p: 0, note: "" };
  const data: PrepData = {
    version: 1, sample: false, start,
    counts: { coding: 0, apt: 0, cs: 2 },
    projects: Object.fromEntries(PROJECT_NAMES.map((name) => [name, PROJECTS[name].map(() => false)])) as PrepData["projects"],
    leftOff: { problem: "", topic: "" },
    today: { free: "", breaks: "", special: "" },
    inputs: { dsaTopic: "", dsaProblem: "", aptTopic: "", aptLevel: "beginner", csTopic: "", project: PROJECT_NAMES[0], stuck: "" },
    log: { [start]: manual },
    dsa: { sprint: 1, start: null, done: {} },
    aptitude: { start: null, done: {}, saved: {} },
    learn: { start: null, done: {} },
    core: { start: null, done: {} },
  };
  const cs = () => pillars(data, now).find((p) => p.id === "cs")!;
  assert.equal(cs().done, 2);
  assert.equal(cs().unit, "topics");
  data.core = { start: second, done: { [lessons[0].id]: second, [lessons[1].id]: third, [lessons[2].id]: third } };
  data.log[second] = { ...manual, s: 0, theory: 1 };
  data.log[third] = { ...manual, s: 0, theory: 2 };
  assert.equal(cs().done, 3);
  assert.equal(cs().unit, "lessons");
  assert.equal(cs().total, lessons.length);
  // Three of 60 lessons in one of five equally weighted pillars count for 1% overall.
  assert.deepEqual(history(data, now).map((row) => row.actual), [0, 0.3, 1]);
  assert.equal(thisWeek(data, now).done, 5);
  assert.equal(streak(data.log, now, dayKey), 3);
  assert.deepEqual(items(data.log[second]), [["cs", 1]]);
  assert.deepEqual(items({ ...manual, theory: 1 }), [["cs", 3]]);
});

test("each lesson, review and mock has a distinct exam shortcut", () => {
  for (const item of exercises) {
    assert.ok(item.shortcut.trim().length >= 12, item.key);
    for (const field of [item.answer, item.lesson?.solution, item.lesson?.method]) {
      assert.notEqual(item.shortcut.trim(), field?.trim(), item.key);
    }
    if (item.key.startsWith("review:")) {
      const original = patterns.find((pattern) => pattern.key === item.key.slice(7));
      assert.equal(item.shortcut, original?.shortcut, item.key);
    }
  }
});

test("placement clock rolls over full days, hours and minutes and stops at zero", () => {
  const end = deadline().getTime();
  assert.deepEqual(countdownParts(end - 164 * 86400000 - 3661000), [164, 1, 1, 1]);
  assert.deepEqual(countdownParts(end - 86400000), [1, 0, 0, 0]);
  assert.deepEqual(countdownParts(end - 86399000), [0, 23, 59, 59]);
  assert.deepEqual(countdownParts(end - 1), [0, 0, 0, 1]);
  assert.deepEqual(countdownParts(end), [0, 0, 0, 0]);
  assert.deepEqual(countdownParts(end + 1000), [0, 0, 0, 0]);
});
