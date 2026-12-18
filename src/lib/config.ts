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

export const SUBJECTS = ["DBMS", "OS", "System Design", "CN"] as const;
export type Subject = (typeof SUBJECTS)[number];

/** Milestones per project, in build order. They are the GitHub repos of the 8-week roadmap. */
export const PROJECTS = {
  "Tool-Calling Chatbot": [
    "Terminal chatbot that remembers the chat",
    "Picks between 3 or more tools",
    "Clean repo with a README on GitHub",
  ],
  "Vector Search Pipeline": [
    "Embeddings + chunking function",
    "Files → chunks → Chroma → search results",
    "Clean repo with a README on GitHub",
  ],
  "RAG Chatbot": [
    "Answers from your files, with citations",
    "Multiple PDFs + a chat UI",
    "Clean repo with a README on GitHub",
    "Hybrid search + re-ranking, with before/after scores",
  ],
  "Agentic RAG Assistant": [
    "Agent loop that picks documents or web",
    "Web search, sources and memory",
    "Clean repo with a README on GitHub",
  ],
  "Personal MCP Server": [
    "First server, tested and connected",
    "Tools you would really use every week",
    "Clean repo with a README on GitHub",
  ],
  "RAG as an MCP Server": [
    "Tool design + architecture sketch",
    "search_docs, get_chunk and list_documents working",
    "Tested in Claude or Cursor, repo on GitHub",
  ],
  "Capstone": [
    "Best parts combined into one working app",
    "Memory, better UI and error handling",
    "Professional README + architecture diagram",
    "1–2 minute demo video + GitHub cleanup",
  ],
} as const;

/** What each project is, its repo name, and the roadmap days that teach each milestone. */
export const PROJECT_INFO: Record<keyof typeof PROJECTS, { pitch: string; repo?: string; needs: string[] }> = {
  "Tool-Calling Chatbot": {
    pitch: "A terminal chatbot that remembers the conversation and decides which tool to use.",
    repo: "llm-tool-calling-chatbot",
    needs: ["Week 1 · Day 3", "Week 1 · Days 4–5", "Week 1 · Day 6"],
  },
  "Vector Search Pipeline": {
    pitch: "Turns text and PDF files into searchable chunks, so you can search by meaning.",
    repo: "embeddings-and-vector-search",
    needs: ["Week 2 · Days 1–2", "Week 2 · Days 3–4", "Week 2 · Days 5–6"],
  },
  "RAG Chatbot": {
    pitch: "Ask questions about your PDFs and get answers that cite the page.",
    repo: "basic-rag-chatbot",
    needs: ["Week 3 · Days 1–2", "Week 3 · Days 3–4", "Week 3 · Days 5–6", "Week 4 · Days 1–6"],
  },
  "Agentic RAG Assistant": {
    pitch: "An agent that decides whether to search your documents or the web, then shows its sources.",
    repo: "agentic-rag-assistant",
    needs: ["Week 5 · Days 1–2", "Week 5 · Days 3–4", "Week 5 · Days 5–6"],
  },
  "Personal MCP Server": {
    pitch: "Gives Claude or Cursor a set of tools that are useful to you.",
    needs: ["Week 6 · Days 1–4", "Week 6 · Day 5", "Week 6 · Day 6"],
  },
  "RAG as an MCP Server": {
    pitch: "Lets Claude or Cursor search your documents through your own RAG.",
    repo: "rag-as-mcp-server",
    needs: ["Week 7 · Days 1–2", "Week 7 · Days 3–4", "Week 7 · Days 5–6"],
  },
  "Capstone": {
    pitch: "The best parts of the other six in one strong project for your resume.",
    needs: ["Week 8 · Days 1–2", "Week 8 · Day 3", "Week 8 · Day 4", "Week 8 · Days 5–6"],
  },
};

export type ProjectName = keyof typeof PROJECTS;
export const PROJECT_NAMES = Object.keys(PROJECTS) as ProjectName[];
export const PROJECT_TOTAL = PROJECT_NAMES.reduce(
  (n, p) => n + PROJECTS[p].length,
  0,
);
