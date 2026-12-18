// DSA sprints: fixed problem lists split into a day-by-day plan.
// Sprint 1 is the 60-problem LeetCode concept ladder (Java, Easy/Medium).
// To add the next target later, append a sprint to SPRINTS.

import { addDays, daysBetween, parseKey } from "./dates";
import type { DsaState } from "./types";

export type Difficulty = "Easy" | "Medium";

export type Problem = {
  /** LeetCode problem number. */
  no: number;
  title: string;
  slug: string;
  diff: Difficulty;
  /** The idea to practise. */
  pattern: string;
};

export type Concept = { name: string; problems: Problem[] };

export type Sprint = {
  id: number;
  name: string;
  /** What this sprint is for, shown under the title. */
  goal: string;
  days: number;
  perDay: number;
  /** A faster start: `perDay` problems a day for the first `days` days. */
  boost?: { days: number; perDay: number; why: string };
  concepts: Concept[];
};

const p = (no: number, title: string, slug: string, diff: Difficulty, pattern: string): Problem => ({
  no,
  title,
  slug,
  diff,
  pattern,
});

// Concept order: Recursion, Bit Manipulation and Strings first, for the TCS CodeVita
// pre-qualifier (11–12 Dec 2026), then the general interview order. Recursion still
// comes before Subarrays & Subsequences, because Subsets II builds on Subsets.
const LADDER: Concept[] = [
  {
    name: "Recursion",
    problems: [
      p(509, "Fibonacci Number", "fibonacci-number", "Easy", "Base case + recurrence, then memoize"),
      p(50, "Pow(x, n)", "powx-n", "Medium", "Halve n recursively; watch Integer.MIN_VALUE"),
      p(78, "Subsets", "subsets", "Medium", "Pick / not-pick recursion"),
      p(17, "Letter Combinations of a Phone Number", "letter-combinations-of-a-phone-number", "Medium", "Backtracking over digit → letters"),
      p(39, "Combination Sum", "combination-sum", "Medium", "Backtracking with reuse + pruning"),
      p(46, "Permutations", "permutations", "Medium", "Backtracking with used[]; undo on return"),
    ],
  },
  {
    name: "Bit Manipulation",
    problems: [
      p(231, "Power of Two", "power-of-two", "Easy", "n & (n-1) clears the lowest set bit"),
      p(191, "Number of 1 Bits", "number-of-1-bits", "Easy", "Count set bits; use >>> in Java"),
      p(136, "Single Number", "single-number", "Easy", "XOR cancels pairs"),
      p(268, "Missing Number", "missing-number", "Easy", "XOR indices with values"),
      p(338, "Counting Bits", "counting-bits", "Easy", "ans[i] = ans[i >> 1] + (i & 1)"),
      p(371, "Sum of Two Integers", "sum-of-two-integers", "Medium", "XOR for sum, AND << 1 for carry"),
    ],
  },
  {
    name: "Strings",
    problems: [
      p(344, "Reverse String", "reverse-string", "Easy", "In-place two-pointer swap on a char[]"),
      p(125, "Valid Palindrome", "valid-palindrome", "Easy", "Two pointers skipping non-alphanumerics"),
      p(14, "Longest Common Prefix", "longest-common-prefix", "Easy", "Vertical scanning, or sort and compare the ends"),
      p(151, "Reverse Words in a String", "reverse-words-in-a-string", "Medium", "Tokenising, extra spaces, StringBuilder"),
      p(3, "Longest Substring Without Repeating Characters", "longest-substring-without-repeating-characters", "Medium", "Sliding window + last-seen index map"),
      p(5, "Longest Palindromic Substring", "longest-palindromic-substring", "Medium", "Expand around the centre (odd and even)"),
    ],
  },
  {
    name: "Hashing",
    problems: [
      p(217, "Contains Duplicate", "contains-duplicate", "Easy", "HashSet membership check in O(1)"),
      p(242, "Valid Anagram", "valid-anagram", "Easy", "Frequency counting with int[26] or a HashMap"),
      p(1, "Two Sum", "two-sum", "Easy", "Complement lookup: value → index in one pass"),
      p(49, "Group Anagrams", "group-anagrams", "Medium", "Canonical key (sorted string or count signature) → list"),
      p(347, "Top K Frequent Elements", "top-k-frequent-elements", "Medium", "Frequency map, then bucket sort or a heap"),
      p(128, "Longest Consecutive Sequence", "longest-consecutive-sequence", "Medium", "HashSet; only count from sequence starts, O(n)"),
    ],
  },
  {
    name: "Mixed Bag",
    problems: [
      p(283, "Move Zeroes", "move-zeroes", "Easy", "Same-direction two pointers (write pointer)"),
      p(169, "Majority Element", "majority-element", "Easy", "Boyer–Moore voting in O(1) space"),
      p(121, "Best Time to Buy and Sell Stock", "best-time-to-buy-and-sell-stock", "Easy", "Track the running minimum and best profit"),
      p(53, "Maximum Subarray", "maximum-subarray", "Medium", "Kadane's algorithm: extend or restart"),
      p(11, "Container With Most Water", "container-with-most-water", "Medium", "Opposite-end pointers; move the shorter wall"),
      p(15, "3Sum", "3sum", "Medium", "Sort, fix one, two-pointer the rest, skip duplicates"),
    ],
  },
  {
    name: "Sorting",
    problems: [
      p(88, "Merge Sorted Array", "merge-sorted-array", "Easy", "Merge step of merge sort, filling from the back"),
      p(977, "Squares of a Sorted Array", "squares-of-a-sorted-array", "Easy", "Two-pointer merge from both ends in O(n)"),
      p(912, "Sort an Array", "sort-an-array", "Medium", "Write merge sort / quick sort yourself"),
      p(75, "Sort Colors", "sort-colors", "Medium", "Dutch National Flag three-pointer partition"),
      p(56, "Merge Intervals", "merge-intervals", "Medium", "Sort by start with a Comparator, greedy merge"),
      p(215, "Kth Largest Element in an Array", "kth-largest-element-in-an-array", "Medium", "Quickselect or a size-k min-heap"),
    ],
  },
  {
    name: "Binary Search",
    problems: [
      p(704, "Binary Search", "binary-search", "Easy", "Classic template; mid = lo + (hi - lo) / 2"),
      p(35, "Search Insert Position", "search-insert-position", "Easy", "Lower bound: first index ≥ target"),
      p(34, "Find First and Last Position of Element in Sorted Array", "find-first-and-last-position-of-element-in-sorted-array", "Medium", "Lower bound + upper bound back to back"),
      p(153, "Find Minimum in Rotated Sorted Array", "find-minimum-in-rotated-sorted-array", "Medium", "Compare mid with the right end"),
      p(33, "Search in Rotated Sorted Array", "search-in-rotated-sorted-array", "Medium", "One half is always sorted; is the target in it?"),
      p(875, "Koko Eating Bananas", "koko-eating-bananas", "Medium", "Binary search on the answer"),
    ],
  },
  {
    name: "Linked List",
    problems: [
      p(206, "Reverse Linked List", "reverse-linked-list", "Easy", "Three-pointer reversal, then recursive"),
      p(876, "Middle of the Linked List", "middle-of-the-linked-list", "Easy", "Slow/fast pointers"),
      p(21, "Merge Two Sorted Lists", "merge-two-sorted-lists", "Easy", "Dummy head + splicing"),
      p(141, "Linked List Cycle", "linked-list-cycle", "Easy", "Floyd's cycle detection"),
      p(19, "Remove Nth Node From End of List", "remove-nth-node-from-end-of-list", "Medium", "Two pointers n apart + dummy node"),
      p(143, "Reorder List", "reorder-list", "Medium", "Middle + reverse second half + merge"),
    ],
  },
  {
    name: "Stacks",
    problems: [
      p(20, "Valid Parentheses", "valid-parentheses", "Easy", "Push opens, pop and match closes (ArrayDeque)"),
      p(232, "Implement Queue using Stacks", "implement-queue-using-stacks", "Easy", "Two stacks, amortised O(1)"),
      p(496, "Next Greater Element I", "next-greater-element-i", "Easy", "Intro to the monotonic stack + HashMap"),
      p(155, "Min Stack", "min-stack", "Medium", "Store the running minimum with each value"),
      p(150, "Evaluate Reverse Polish Notation", "evaluate-reverse-polish-notation", "Medium", "Stack-based postfix evaluation"),
      p(739, "Daily Temperatures", "daily-temperatures", "Medium", "Monotonic decreasing stack of indices"),
    ],
  },
  {
    name: "Subarrays & Subsequences",
    problems: [
      p(724, "Find Pivot Index", "find-pivot-index", "Easy", "Running prefix sum vs total minus prefix"),
      p(392, "Is Subsequence", "is-subsequence", "Easy", "Two-pointer matching"),
      p(238, "Product of Array Except Self", "product-of-array-except-self", "Medium", "Prefix and suffix products, no division"),
      p(560, "Subarray Sum Equals K", "subarray-sum-equals-k", "Medium", "Prefix sum + HashMap of counts"),
      p(209, "Minimum Size Subarray Sum", "minimum-size-subarray-sum", "Medium", "Variable-size sliding window"),
      p(90, "Subsets II", "subsets-ii", "Medium", "Sort, then skip equal siblings"),
    ],
  },
];

export const SPRINTS: Sprint[] = [
  {
    id: 1,
    name: "Sprint 1: Core ladder",
    goal: "60 LeetCode problems across 10 concepts, easy warm-ups up to interview-grade mediums.",
    days: 30,
    perDay: 2,
    // 3 a day for 6 days finishes Recursion, Bit Manipulation and Strings by CodeVita (11 Dec).
    // Then 2 a day finishes the rest on day 27; days 28–30 are for revision.
    boost: { days: 6, perDay: 3, why: "CodeVita week" },
    concepts: LADDER,
  },
];

/** What comes after the last sprint, until it is written into SPRINTS. */
export const NEXT_TARGET = {
  name: "Sprint 2: Trees, Graphs and DP",
  note: "Not planned yet. When Sprint 1 is done, plan it the same way: BFS/DFS, trees, then 1D DP (Number of Islands, LRU Cache, Climbing Stairs…).",
};

export const sprintById = (id: number) => SPRINTS.find((s) => s.id === id) ?? SPRINTS[0];

export const problemKey = (pr: Problem) => `lc-${pr.no}`;
export const problemUrl = (pr: Problem) => `https://leetcode.com/problems/${pr.slug}/`;

export type PlanItem = Problem & { key: string; concept: string };
export type PlanDay = { day: number; concept: string; items: PlanItem[] };

/** All problems of a sprint in order. */
export function sprintProblems(s: Sprint): PlanItem[] {
  return s.concepts.flatMap((c) => c.problems.map((pr) => ({ ...pr, key: problemKey(pr), concept: c.name })));
}

export const REVISION = "Revision";

/** Problems planned for a given day (1-based) of the sprint. */
export const perDayOn = (s: Sprint, day: number) => (s.boost && day <= s.boost.days ? s.boost.perDay : s.perDay);

/**
 * The sprint split into days. Days left over after the last problem are
 * revision days (no new problems).
 */
export function sprintPlan(s: Sprint): PlanDay[] {
  const all = sprintProblems(s);
  let next = 0;
  return Array.from({ length: s.days }, (_, i) => {
    const n = perDayOn(s, i + 1);
    const items = all.slice(next, next + n);
    next += items.length;
    const concepts = [...new Set(items.map((x) => x.concept))];
    return { day: i + 1, concept: items.length ? concepts.join(" + ") : REVISION, items };
  });
}

export type SprintStatus = {
  sprint: Sprint;
  plan: PlanDay[];
  total: number;
  done: number;
  started: boolean;
  /** 1-based day of the sprint today (0 before it starts, > days after it ends). */
  day: number;
  /** Problems that should be done before today. */
  expected: number;
  /** Problems planned up to and including today. */
  dueToday: number;
  endDate: Date | null;
  finished: boolean;
};

export function sprintStatus(dsa: DsaState, now: Date): SprintStatus {
  const sprint = sprintById(dsa.sprint);
  const plan = sprintPlan(sprint);
  const total = plan.reduce((n, d) => n + d.items.length, 0);
  const done = plan.reduce((n, d) => n + d.items.filter((x) => dsa.done[x.key]).length, 0);
  if (!dsa.start) {
    return { sprint, plan, total, done, started: false, day: 0, expected: 0, dueToday: 0, endDate: null, finished: false };
  }
  const start = parseKey(dsa.start);
  const day = daysBetween(start, now) + 1;
  const upTo = (d: number) => plan.slice(0, Math.max(0, d)).reduce((n, x) => n + x.items.length, 0);
  return {
    sprint,
    plan,
    total,
    done,
    started: true,
    day,
    expected: upTo(day - 1),
    dueToday: upTo(day),
    endDate: addDays(start, sprint.days - 1),
    finished: done >= total,
  };
}

/** Calendar date of a plan day, or null before the sprint starts. */
export const planDate = (dsa: DsaState, day: number) => (dsa.start ? addDays(parseKey(dsa.start), day - 1) : null);

/** Today's planned problems and the earliest unsolved ones before today. */
export function sprintToday(dsa: DsaState, now: Date) {
  const st = sprintStatus(dsa, now);
  const today = st.started ? (st.plan[st.day - 1]?.items ?? []) : [];
  const overdue = st.started
    ? st.plan.slice(0, Math.max(0, Math.min(st.day - 1, st.plan.length))).flatMap((d) => d.items.filter((x) => !dsa.done[x.key]))
    : [];
  const all = st.plan.flatMap((d) => d.items);
  /** First unsolved: overdue first, then today's, then the rest of the plan. */
  const next = overdue[0] ?? today.find((x) => !dsa.done[x.key]) ?? all.find((x) => !dsa.done[x.key]) ?? null;
  return { st, today, overdue, next };
}
