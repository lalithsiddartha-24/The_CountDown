import { strict as assert } from "node:assert";
import { test } from "node:test";
import { TOTALS } from "../src/lib/config";
import { addDays, dayKey, parseKey } from "../src/lib/dates";
import { dsaPlan, modules, problems, roadmap } from "../src/lib/dsa";
import type { DsaState } from "../src/lib/types";

const now = parseKey("2026-12-26");
const fresh = (): DsaState => ({ sprint: 1, start: null, done: {} });

test("the sheet schedules unique practice questions only", () => {
  assert.equal(modules.length, 19);
  assert.equal(problems.length, 403);
  assert.equal(TOTALS.coding, problems.length);
  assert.equal(new Set(problems.map((x) => x.key)).size, problems.length);
  assert.equal(roadmap.length, 458);
  assert.ok(roadmap.every((item) => new URL(item.url).origin === "https://leetcode.com"));
  assert.equal(problems.find((x) => x.key === "lc-35")?.title, "Search insert position");
  assert.equal(problems[0].title, "Pattern 1");
});

test("ten days at two, followed by three or four with an inclusive finish", () => {
  const data = fresh();
  assert.equal(dsaPlan(data, now).days, 202);
  const from = dayKey(addDays(now, 10));
  for (const daily of [3, 4]) {
    data.pace = { daily: 2, change: { daily, from } };
    const plan = dsaPlan(data, now);
    assert.equal(plan.scheduledDay(19), 9);
    assert.equal(plan.scheduledDay(20), 10);
    assert.equal(plan.days, daily === 3 ? 138 : 106);
    assert.equal(dayKey(plan.endDate), dayKey(addDays(now, plan.days - 1)));
    assert.equal(dsaPlan(data, addDays(now, 10)).today.length, daily);
  }
});

test("out of order solves use slots, missed work rolls over and undo restores the queue", () => {
  const data = fresh();
  const key = problems[50].key;
  data.done[key] = dayKey(now);
  assert.deepEqual(dsaPlan(data, now).today, [problems[50], problems[0]]);
  assert.equal(dsaPlan(data, now).days, 202);
  data.done[problems[0].key] = dayKey(now);
  assert.equal(dsaPlan(data, now).scheduledDay(0), 1);
  delete data.done[key];
  assert.deepEqual(dsaPlan(data, now).today, problems.slice(0, 2));
  const later = dsaPlan(data, addDays(now, 5));
  assert.deepEqual(later.today, problems.slice(1, 3));
  assert.equal(later.days, 201);
});

test("only matching legacy solves count and a completed sheet keeps its final date", () => {
  const data = fresh();
  data.done = { "lc-35": "2026-12-20", "lc-99999": "2026-12-20" };
  assert.equal(dsaPlan(data, now).done, 1);
  for (const item of problems) data.done[item.key] = "2026-12-24";
  const plan = dsaPlan(data, now);
  assert.equal(dayKey(plan.endDate), "2026-12-24");
  assert.equal(plan.days, 0);
  assert.equal(plan.today.length, 0);
});

test("LeetCode links preserve distinct A2Z progress and identify practice alternatives", () => {
  const twoSum = problems.find((x) => x.key === "lc-1")!;
  assert.equal(twoSum.url, "https://leetcode.com/problems/two-sum/");
  assert.equal(twoSum.linkLabel, "LC 1");
  assert.equal(problems.find((x) => x.title === "Morris Preorder Traversal")?.leetcodeId, 144);
  assert.ok(problems.some((x) => x.linkLabel.startsWith("Related")));
  assert.equal(problems.filter((x) => x.directMatch).length, 231);
  assert.equal(problems.filter((x) => x.leetcodeId).length, 378);
  for (const item of problems) {
    const url = new URL(item.url);
    if (item.leetcodeId) {
      assert.match(url.pathname, /^\/problems\/[a-z0-9-]+\/$/);
      if (item.key.startsWith("lc-")) assert.equal(item.key, "lc-" + item.leetcodeId);
    } else {
      assert.equal(item.linkLabel, "Search LeetCode");
      assert.equal(url.searchParams.get("search"), item.title);
    }
  }
});
