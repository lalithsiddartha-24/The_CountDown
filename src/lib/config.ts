// Fixed goals for the placement season. Change these to change the targets.

/** Campus placement deadline (local time): 1 June 2027. */
export const DEADLINE = { year: 2027, month: 6, day: 1 };

export type CounterId = "coding" | "apt" | "cs";
export type PillarId = CounterId | "proj";

export const TOTALS: Record<CounterId, number> = {
  coding: 60, // Sprint 1 of the DSA plan; the real total comes from lib/dsa.ts
  apt: 40,
  cs: 60,
};

export const COUNTERS: { id: CounterId; name: string; unit: string }[] = [
  { id: "coding", name: "Coding", unit: "problems" },
  { id: "apt", name: "Aptitude", unit: "topics or mocks" },
  { id: "cs", name: "CS fundamentals", unit: "topics" },
];

export const SUBJECTS = ["DBMS", "OOPs", "OS", "CN"] as const;
export type Subject = (typeof SUBJECTS)[number];

/** Four weekly milestones per project. */
export const PROJECTS = {
  "Notes RAG": [
    "PDF upload → text → chunks",
    "Embeddings into pgvector",
    "Retrieval + answers with sources",
    "React UI + deploy on Vercel",
  ],
  "AI Interview Coach": [
    "Question bank + Express API",
    "Answer capture + LLM feedback",
    "Score history in Supabase",
    "Polish + deploy",
  ],
  "IssueFlow + AI": [
    "Issue CRUD + Supabase auth",
    "Board UI in React",
    "AI triage: labels and priority",
    "Deploy + README",
  ],
} as const;

export type ProjectName = keyof typeof PROJECTS;
export const PROJECT_NAMES = Object.keys(PROJECTS) as ProjectName[];
export const PROJECT_TOTAL = PROJECT_NAMES.reduce(
  (n, p) => n + PROJECTS[p].length,
  0,
);
