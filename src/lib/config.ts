// Fixed goals for the placement season. Change these to change the targets.

/** Campus placement deadline (local time): 1 June 2027. */
export const DEADLINE = { year: 2027, month: 6, day: 1 };

export type CounterId = "coding" | "apt" | "cs";
export type PillarId = CounterId | "learn" | "proj";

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

/** Milestones per project, in build order. */
export const PROJECTS = {
  "AI Interview Video Coach": [
    "Interview room: camera, mic and a question on screen",
    "Live transcript with speech-to-text",
    "Grammar fixes + a confident rewrite of each answer",
    "Confidence signals: pace, filler words, pauses",
    "Report card + score history in Supabase",
    "Optional: peer mock interview over WebRTC",
  ],
  "Placement Notes Assistant": [
    "Upload PDFs → clean text → chunks",
    "Embeddings into Supabase pgvector",
    "Answers with citations to your notes",
    "Hybrid search + reranking",
    "Eval set: recall@5 and faithfulness",
    "Chat UI + deploy on Vercel",
  ],
  "CountDown MCP Server": [
    "Server with a get_today tool over stdio",
    "Tools, resources and prompts on your real data",
    "Connect it to Claude and plan a day",
    "HTTP transport + confirm-before-write",
    "Tests, demo video and README",
  ],
} as const;

/** One line on what each project is, and the learning days each milestone needs. */
export const PROJECT_INFO: Record<keyof typeof PROJECTS, { pitch: string; needs: [number, number][] }> = {
  "AI Interview Video Coach": {
    pitch: "Practise answers on camera with an AI interviewer that fixes your grammar and scores your confidence.",
    needs: [[1, 4], [1, 6], [4, 8], [5, 8], [13, 15], [13, 15]],
  },
  "Placement Notes Assistant": {
    pitch: "Ask questions about your DBMS, OS, CN and OOPs notes and get answers that cite the page.",
    needs: [[16, 19], [17, 20], [21, 22], [23, 25], [26, 28], [29, 30]],
  },
  "CountDown MCP Server": {
    pitch: "Let Claude read your CountDown progress and plan your day through MCP.",
    needs: [[31, 35], [36, 40], [39, 40], [41, 42], [43, 45]],
  },
};

export type ProjectName = keyof typeof PROJECTS;
export const PROJECT_NAMES = Object.keys(PROJECTS) as ProjectName[];
export const PROJECT_TOTAL = PROJECT_NAMES.reduce(
  (n, p) => n + PROJECTS[p].length,
  0,
);
