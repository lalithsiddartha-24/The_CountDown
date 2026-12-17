export const DEADLINE = new Date(2027, 5, 1); // 1 June 2027, local midnight
export const DEADLINE_LABEL = "1 June 2027";
export const APTITUDE_SPRINT_DAYS = 45;

export type PillarId = "coding" | "aptitude" | "cs" | "projects";

export interface Pillar {
  id: PillarId;
  name: string;
  short: string;
  total: number;
  unit: string;
  /** Optional sprint window in days from start date (instead of stretching to DEADLINE). */
  targetDays?: number;
  /** Accent hex color (restrained minimal dot/bar). */
  accent: string;
  /** Subtle secondary gradient stop. */
  accentTo: string;
}

export const PILLARS: Pillar[] = [
  { id: "coding", name: "Coding & DSA", short: "DSA", total: 125, unit: "problems", accent: "#f59e0b", accentTo: "#fb923c" },
  {
    id: "aptitude",
    name: "Aptitude",
    short: "Apt",
    total: APTITUDE_SPRINT_DAYS,
    unit: "days / topics",
    targetDays: APTITUDE_SPRINT_DAYS,
    accent: "#10b981",
    accentTo: "#2dd4bf",
  },
  { id: "cs", name: "CS Fundamentals", short: "CS", total: 60, unit: "topics", accent: "#818cf8", accentTo: "#a78bfa" },
  { id: "projects", name: "Projects", short: "Proj", total: 12, unit: "milestones", accent: "#f472b6", accentTo: "#fb7185" },
];

/** Ordered priority flow: DBMS -> OS -> System Design -> CN (OOPs excluded). */
export const CS_SUBJECTS = ["DBMS", "OS", "System Design", "CN"] as const;
export type CsSubject = (typeof CS_SUBJECTS)[number];

export interface DsaPattern {
  id: string;
  name: string;
  target: number;
  hint: string;
}

export const DSA_PATTERNS: DsaPattern[] = [
  { id: "arrays-hashing", name: "Arrays & Hashing", target: 12, hint: "Prefix sums, frequency maps, Kadane, sorting" },
  { id: "two-pointers", name: "Two Pointers", target: 8, hint: "Sorted pairs, fast/slow, partitioning" },
  { id: "sliding-window", name: "Sliding Window", target: 8, hint: "Fixed & variable windows, monotonic deque" },
  { id: "stack", name: "Stack & Monotonic Stack", target: 8, hint: "Next greater element, parentheses, expression eval" },
  { id: "binary-search", name: "Binary Search", target: 10, hint: "Rotated arrays, binary search on answer" },
  { id: "linked-list", name: "Linked List", target: 8, hint: "Reversal, cycle detection, merge, LRU cache" },
  { id: "trees", name: "Trees & BST", target: 14, hint: "DFS/BFS, LCA, diameter, BST validation" },
  { id: "tries", name: "Tries", target: 4, hint: "Prefix tree insert/search, word matching" },
  { id: "heap", name: "Heap / Priority Queue", target: 7, hint: "Top-K, K-way merge, running median" },
  { id: "backtracking", name: "Backtracking", target: 8, hint: "Subsets, permutations, N-Queens, word search" },
  { id: "graphs", name: "Graphs", target: 14, hint: "BFS/DFS, topo sort, union-find, Dijkstra" },
  { id: "dp-1d", name: "1D Dynamic Programming", target: 12, hint: "House robber, LIS, coin change, word break" },
  { id: "dp-2d", name: "2D Dynamic Programming", target: 6, hint: "Grid paths, LCS, edit distance, knapsack" },
  { id: "greedy-intervals", name: "Greedy & Intervals", target: 6, hint: "Merge intervals, meeting rooms, jump game" },
];

export interface ProjectMilestone {
  id: string;
  project: string;
  week: string;
  title: string;
}

export const PROJECTS = ["Notes RAG", "AI Interview Coach", "IssueFlow + AI"] as const;

export const PROJECT_MILESTONES: ProjectMilestone[] = [
  { id: "nr-1", project: "Notes RAG", week: "Milestone 1", title: "PDF upload → text extraction → chunking" },
  { id: "nr-2", project: "Notes RAG", week: "Milestone 2", title: "Embeddings + pgvector similarity search" },
  { id: "nr-3", project: "Notes RAG", week: "Milestone 3", title: "RAG answer synthesis with page citations" },
  { id: "nr-4", project: "Notes RAG", week: "Milestone 4", title: "Auth, evaluation metrics & Vercel deploy" },

  { id: "ic-1", project: "AI Interview Coach", week: "Milestone 1", title: "Role/resume parser + structured question bank" },
  { id: "ic-2", project: "AI Interview Coach", week: "Milestone 2", title: "Timed answer capture + streaming feedback" },
  { id: "ic-3", project: "AI Interview Coach", week: "Milestone 3", title: "Rubric scoring (clarity, depth, STAR)" },
  { id: "ic-4", project: "AI Interview Coach", week: "Milestone 4", title: "Session history dashboard & deploy" },

  { id: "if-1", project: "IssueFlow + AI", week: "Milestone 1", title: "Issue CRUD, status workflow & Postgres schema" },
  { id: "if-2", project: "IssueFlow + AI", week: "Milestone 2", title: "AI auto-triage, severity & duplicate detection" },
  { id: "if-3", project: "IssueFlow + AI", week: "Milestone 3", title: "Realtime activity feed & team filters" },
  { id: "if-4", project: "IssueFlow + AI", week: "Milestone 4", title: "Testing, README architecture diagram & deploy" },
];
