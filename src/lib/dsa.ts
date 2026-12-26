import { leetcode } from "./leetcode";
import { links } from "./a2z";
import { addDays, dayKey, daysBetween, parseKey } from "./dates";
import type { DsaPace, DsaState } from "./types";

export const sheetUrl = "https://leetcode.com/problemset/";
export const roadmap = links.map(([concept, pattern, title, path, legacy]) => {
  const slug = path.split("?")[0].split("/").pop()!;
  const kind = path.startsWith("/learning/") ? "Lesson" : path.includes("/contest/") ? "Contest" : "Problem";
  const reference = kind === "Problem" ? leetcode[slug] : undefined;
  const related = reference?.includes("related");
  const premium = reference?.includes("premium");
  const url = reference
    ? `https://leetcode.com/problems/${reference[1]}/`
    : kind === "Contest"
      ? "https://leetcode.com/contest/"
      : kind === "Lesson"
        ? "https://leetcode.com/explore/"
        : sheetUrl + "?search=" + encodeURIComponent(title);
  const linkLabel = reference
    ? `${related ? "Related · " : ""}LC ${reference[0]}${premium ? " · Premium" : ""}`
    : kind === "Contest"
      ? "LeetCode contests"
      : kind === "Lesson"
        ? "LeetCode Explore"
        : "Search LeetCode";
  return {
    concept,
    pattern,
    title,
    url,
    kind,
    linkLabel,
    directMatch: Boolean(reference && !related),
    leetcodeId: reference?.[0],
    leetcodeSlug: reference?.[1],
    // Never use a related exercise's LeetCode ID as a progress key.
    key: legacy ? "lc-" + legacy : "a2z-" + slug,
  };
});
export type PlanItem = (typeof roadmap)[number];
export const problems = roadmap.filter((x) => x.kind === "Problem");
export const modules = [...new Set(roadmap.map((x) => x.concept))].map((name) => ({
  name,
  items: roadmap.filter((x) => x.concept === name),
}));

function activePace(dsa: DsaState, now: Date): DsaPace {
  const pace = dsa.pace ?? { daily: 2 };
  return pace.change && pace.change.from <= dayKey(now) ? { daily: pace.change.daily } : pace;
}

// Replan from the first unsolved item. Today's solves already consumed slots,
// including out-of-order solves. Missed days never create a double quota.
export function dsaPlan(dsa: DsaState, now: Date) {
  const date = dayKey(now);
  const pace = activePace(dsa, now);
  const solvedToday = problems.filter((x) => dsa.done[x.key] === date);
  const pending = problems.filter((x) => !dsa.done[x.key]);
  const capacity = Math.max(0, pace.daily - solvedToday.length);
  const today = [...solvedToday, ...pending.slice(0, capacity)];
  const remaining = pending.length;
  const done = problems.length - remaining;
  const switchDay = pace.change ? daysBetween(now, parseKey(pace.change.from)) : Infinity;
  const firstSlots = capacity + (switchDay - 1) * pace.daily;
  function scheduledDay(index: number) {
    if (index < capacity) return 0;
    if (pace.change && index >= firstSlots)
      return switchDay + Math.floor((index - firstSlots) / pace.change.daily);
    return 1 + Math.floor((index - capacity) / pace.daily);
  }
  const days = remaining ? scheduledDay(remaining - 1) + 1 : 0;
  const endDate = remaining
    ? addDays(now, days - 1)
    : parseKey(
        problems
          .map((x) => dsa.done[x.key])
          .sort()
          .at(-1)!,
      );
  return {
    pace,
    today,
    remaining,
    done,
    total: problems.length,
    next: pending[0],
    days,
    endDate,
    finished: !remaining,
    solvedToday: solvedToday.length,
    pending,
    scheduledDay,
  };
}
