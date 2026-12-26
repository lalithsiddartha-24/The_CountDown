import { strict as assert } from "node:assert";
import { test } from "node:test";
import { parseKey } from "../src/lib/dates";
import { nextReview, recordReview, reviewQueue } from "../src/lib/revisions";
import type { DsaState, LearnState } from "../src/lib/types";

test("DSA reviews follow calendar days and never change the solve date", () => {
  const key = "lc-35";
  const d: DsaState = { sprint: 1, start: null, done: { [key]: "2026-12-29" } };
  const first = parseKey("2027-01-01");
  const second = parseKey("2027-01-11");
  recordReview(d, key, parseKey("2026-12-31"));
  assert.equal(d.reviews, undefined);
  assert.deepEqual(reviewQueue(d, first).due, [
    { key, due: "2027-01-01", round: 1 },
  ]);
  recordReview(d, key, first);
  recordReview(d, key, first);
  assert.deepEqual(nextReview(d, key), { due: "2027-01-11", round: 2 });
  recordReview(d, key, second);
  assert.deepEqual(nextReview(d, key), { due: "2027-01-14", round: 3 });
  assert.equal(d.done[key], "2026-12-29");
  recordReview(d, key, second, true);
  assert.equal(reviewQueue(d, second).due[0].round, 2);
});

test("Learn shows overdue tasks across tracks and schedules ten days from a late review", () => {
  const d: LearnState = {
    start: null,
    done: { "l1-0": "2028-02-27", "r1.3-0": "2028-02-26" },
  };
  const now = parseKey("2028-03-05");
  const key = "r1.3-0";
  assert.deepEqual(
    reviewQueue(d, now).due.map((r) => r.key),
    [key, "l1-0"],
  );
  recordReview(d, key, now);
  assert.deepEqual(reviewQueue(d, now).reviewed, [key]);
  assert.equal(reviewQueue(d, now).upcoming[0].due, "2028-03-15");
  recordReview(d, key, now, true);
  assert.equal(nextReview(d, key)?.due, "2028-02-29");
  recordReview(d, "missing", now);
  assert.equal(nextReview(d, "missing"), null);
});

test("existing two-review saves continue indefinitely and undo restores the previous interval", () => {
  const key = "l1-0";
  const d: LearnState = {
    start: null,
    done: { [key]: "2027-01-01" },
    reviews: { [key]: { first: "2027-01-04", second: "2027-01-14" } },
  };
  const dates = ["2027-01-17", "2027-01-27", "2027-01-30", "2027-02-09", "2027-02-12"];
  dates.forEach((due, i) => {
    const now = parseKey(due);
    assert.deepEqual(nextReview(d, key), { due, round: i + 3 });
    recordReview(d, key, now);
    assert.deepEqual(reviewQueue(d, now).reviewed, [key]);
    assert.equal(reviewQueue(d, now).due.length, 0);
    recordReview(d, key, now, true);
    assert.deepEqual(nextReview(d, key), { due, round: i + 3 });
    recordReview(d, key, now);
  });
  recordReview(d, key, parseKey("2027-02-25"));
  assert.deepEqual(nextReview(d, key), { due: "2027-02-28", round: 9 });
});
