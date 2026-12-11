// The learning plans. The 8-week roadmap lives in roadmap.ts; this file holds the
// 45-day plan (LLM fine-tuning, then RAG, then MCP) and the maths both share.
// About 1.5–2 hours a day. Each day: a few concrete tasks and one self-check.

import { addDays, daysBetween, parseKey } from "./dates";
import { ROADMAP_BLOCKS } from "./roadmap";
import type { LearnState } from "./types";

export type LearnTask = { text: string; mins: number; url?: string };
export type LearnDay = {
  /** Calendar day in the plan, from 1. */
  day: number;
  topic: string;
  tasks: LearnTask[];
  check: string;
  build?: boolean;
  /** What you should have at the end of the day. */
  out?: string;
  /** Task-key prefix and display name, when they aren't just the day number. */
  id?: string;
  label?: string;
};
export type LearnBlock = { id: string; name: string; days: LearnDay[] };

const t = (text: string, mins: number, url?: string): LearnTask => ({ text, mins, url });

const L = {
  karpathyIntro: "https://www.youtube.com/watch?v=zjkBMFhNj_g",
  karpathyTokenizer: "https://www.youtube.com/watch?v=zduSFxRajkE",
  tiktokenizer: "https://tiktokenizer.vercel.app",
  hfCourse: "https://huggingface.co/learn/llm-course",
  aiStudio: "https://aistudio.google.com",
  groq: "https://console.groq.com",
  ollama: "https://ollama.com",
  colab: "https://colab.research.google.com",
  chatTemplates: "https://huggingface.co/docs/transformers/chat_templating",
  peft: "https://huggingface.co/docs/peft",
  lora: "https://arxiv.org/abs/2106.09685",
  qlora: "https://arxiv.org/abs/2305.14314",
  dpo: "https://arxiv.org/abs/2305.18290",
  unsloth: "https://docs.unsloth.ai",
  supabaseAi: "https://supabase.com/docs/guides/ai",
  hybrid: "https://supabase.com/docs/guides/ai/hybrid-search",
  pgvector: "https://github.com/pgvector/pgvector",
  nomic: "https://ollama.com/library/nomic-embed-text",
  pdfParse: "https://www.npmjs.com/package/pdf-parse",
  reranker: "https://huggingface.co/BAAI/bge-reranker-base",
  contextual: "https://www.anthropic.com/news/contextual-retrieval",
  ragas: "https://docs.ragas.io",
  mcp: "https://modelcontextprotocol.io",
  mcpSpec: "https://modelcontextprotocol.io/specification",
  mcpTs: "https://github.com/modelcontextprotocol/typescript-sdk",
  inspector: "https://github.com/modelcontextprotocol/inspector",
  servers: "https://github.com/modelcontextprotocol/servers",
};

export const LEARN_BLOCKS: LearnBlock[] = [
  {
    id: "ft",
    name: "LLMs & fine-tuning",
    days: [
      { day: 1, topic: "How LLMs work", check: "Explain next-token prediction in two lines.", tasks: [
        t("Watch Karpathy's “Intro to Large Language Models”", 60, L.karpathyIntro),
        t("Write one page of notes: pretraining vs assistant model", 30),
      ] },
      { day: 2, topic: "Tokens & context windows", check: "Say why LLMs miscount letters in “strawberry”.", tasks: [
        t("Paste sentences into a tokenizer and compare token counts", 20, L.tiktokenizer),
        t("Watch the first 40 minutes of Karpathy's tokenizer video", 40, L.karpathyTokenizer),
        t("Note what a context window limits and what happens past it", 20),
      ] },
      { day: 3, topic: "Training stages", check: "Name each stage and the data it uses.", tasks: [
        t("Read about pretraining → instruction tuning → RLHF", 40, L.hfCourse),
        t("Skim the DPO paper abstract and intro (concept only)", 25, L.dpo),
        t("Draw the three stages as a diagram in your notes", 15),
      ] },
      { day: 4, topic: "Sampling & prompting", check: "Predict how output changes when temperature goes up.", tasks: [
        t("Try temperature, top-p and system prompts in AI Studio", 40, L.aiStudio),
        t("Write a few-shot prompt that fixes grammar in an interview answer", 30),
        t("Create a free Groq key and send one request from Node", 30, L.groq),
      ] },
      { day: 5, topic: "Prompting vs RAG vs fine-tuning", check: "Pick the right approach for 5 scenarios and say why.", tasks: [
        t("List when each approach fits: behaviour, knowledge, format, cost", 40),
        t("Make a decision table for your 3 projects", 30),
      ] },
      { day: 6, topic: "Local models with Ollama", check: "Get a reply from a local model through your own script.", tasks: [
        t("Install Ollama and run a 1–3B model", 30, L.ollama),
        t("Call it from a Node script with fetch", 40),
        t("Compare its answers with the hosted model from day 4", 20),
      ] },
      { day: 7, topic: "Hugging Face basics", check: "Load a model in Colab and generate text.", tasks: [
        t("Tour the Hub: model cards, licences, sizes", 25, L.hfCourse),
        t("Run a transformers text-generation pipeline in Colab", 50, L.colab),
      ] },
      { day: 8, topic: "Datasets & chat templates", check: "Explain what a chat template is and why the format must match.", tasks: [
        t("Read how chat templates work", 25, L.chatTemplates),
        t("Write 60–100 JSONL examples: hesitant answer → confident answer + grammar fixes", 80),
      ] },
      { day: 9, topic: "LoRA", check: "Explain why LoRA trains under 1% of the weights.", tasks: [
        t("Read the PEFT LoRA guide: rank, alpha, target modules", 40, L.peft),
        t("Skim the LoRA paper's figure 1 and intro", 25, L.lora),
        t("Write the idea in your own words with a small matrix sketch", 20),
      ] },
      { day: 10, topic: "QLoRA & quantisation", check: "Estimate memory for a full fine-tune vs QLoRA on a 1B model.", tasks: [
        t("Read the QLoRA paper's intro and results table", 35, L.qlora),
        t("Do the memory maths: fp16 vs 4-bit weights for 1B and 3B models", 30),
      ] },
      { day: 11, topic: "First fine-tune", check: "Read the loss curve and say whether training worked.", tasks: [
        t("Open an Unsloth Colab notebook for a small model", 20, L.unsloth),
        t("Run it end to end on the sample dataset (free GPU)", 60, L.colab),
        t("Screenshot the loss curve and note what it shows", 15),
      ] },
      { day: 12, topic: "Fine-tune on your data", check: "Load your adapter and see the new answer style.", tasks: [
        t("Swap in your day-8 dataset and train", 60, L.unsloth),
        t("Save the LoRA adapter to the Hugging Face Hub", 20),
        t("Generate 5 answers with the adapter loaded", 20),
      ] },
      { day: 13, topic: "Evaluate it", check: "Show 10 side-by-side outputs with scores.", tasks: [
        t("Hold out 10 examples and generate base vs tuned answers", 40),
        t("Score them with a rubric, then with an LLM-as-judge prompt", 40),
        t("Write down signs of overfitting you saw", 15),
      ] },
      { day: 14, topic: "Serve it", check: "Call your tuned model through a localhost API.", tasks: [
        t("Merge the adapter and export to GGUF", 40, L.unsloth),
        t("Import it into Ollama and call it from Express", 50, L.ollama),
      ] },
      { day: 15, topic: "Mini-build: Answer polisher", build: true, check: "Demo it and defend which approach wins.", tasks: [
        t("Build an API: spoken answer in → grammar fixes + confident rewrite out", 70),
        t("Compare your tuned model with a prompted hosted model", 30),
        t("Write a README with findings", 20),
      ] },
    ],
  },
  {
    id: "rag",
    name: "RAG",
    days: [
      { day: 16, topic: "Why RAG", check: "Draw the full RAG pipeline from memory.", tasks: [
        t("Read Supabase's AI & Vectors overview", 30, L.supabaseAi),
        t("Read Anthropic's contextual retrieval post", 30, L.contextual),
        t("Draw the pipeline: load → chunk → embed → store → retrieve → answer", 20),
      ] },
      { day: 17, topic: "Embeddings", check: "Predict which sentence pairs score closest, then check.", tasks: [
        t("Pull nomic-embed-text in Ollama", 15, L.nomic),
        t("Embed 10 sentences and compute cosine similarity in Node", 60),
      ] },
      { day: 18, topic: "Loading documents", check: "Get clean text out of 3 of your college PDFs.", tasks: [
        t("Extract PDF text in Node", 45, L.pdfParse),
        t("Clean headers, page numbers and broken lines", 35),
      ] },
      { day: 19, topic: "Chunking", check: "Explain the chunk-size trade-off with an example.", tasks: [
        t("Try fixed-size, recursive and heading-based chunking", 60),
        t("Compare chunk sizes 300 / 800 / 1500 with overlap", 30),
      ] },
      { day: 20, topic: "pgvector in Supabase", check: "Run a nearest-neighbour SQL query.", tasks: [
        t("Enable the vector extension and create a chunks table", 30, L.supabaseAi),
        t("Add an HNSW index and insert your embeddings", 40, L.pgvector),
        t("Query the 5 nearest chunks with SQL", 20),
      ] },
      { day: 21, topic: "Retrieval", check: "Retrieve the right chunk for 5 test questions.", tasks: [
        t("Write a match function (RPC) with top-k and a threshold", 45, L.supabaseAi),
        t("Add metadata filters: subject, file, page", 30),
      ] },
      { day: 22, topic: "Answers with citations", check: "Get answers whose citations match the source.", tasks: [
        t("Assemble the prompt from retrieved chunks with IDs", 40),
        t("Make the model cite chunk IDs and say “I don't know” when unsure", 40),
      ] },
      { day: 23, topic: "Hybrid search", check: "Show a query where keyword search beats vectors.", tasks: [
        t("Follow the Supabase hybrid search guide", 50, L.hybrid),
        t("Merge keyword and vector results with RRF", 30),
      ] },
      { day: 24, topic: "Reranking", check: "Show the ranking before and after reranking.", tasks: [
        t("Learn how a cross-encoder reranker differs from embeddings", 25, L.reranker),
        t("Rerank your top 20 down to top 5", 50),
      ] },
      { day: 25, topic: "Query improvements", check: "Say when query rewriting helps and when it hurts.", tasks: [
        t("Add query rewriting for vague questions", 40),
        t("Try multi-query and HyDE on 5 hard questions", 40),
      ] },
      { day: 26, topic: "Retrieval evaluation", check: "Report your recall@5 number.", tasks: [
        t("Write 20 question–answer pairs from your notes", 50),
        t("Measure recall@k for your setup", 40),
      ] },
      { day: 27, topic: "Answer evaluation", check: "Catch one unfaithful answer automatically.", tasks: [
        t("Read about faithfulness and answer relevance", 30, L.ragas),
        t("Score your 20 answers with an LLM judge", 50),
      ] },
      { day: 28, topic: "Failure modes", check: "List 5 failure modes with a fix for each.", tasks: [
        t("Reproduce wrong-chunk, lost-in-the-middle and stale-data failures", 50),
        t("Test prompt injection hidden inside a document", 30),
      ] },
      { day: 29, topic: "Chat experience", check: "Ask a follow-up question that works.", tasks: [
        t("Stream answers into a React UI", 50),
        t("Rewrite follow-up questions into standalone queries", 40),
      ] },
      { day: 30, topic: "Mini-build: Ask my DBMS notes", build: true, check: "Demo it with your eval numbers.", tasks: [
        t("End to end over one subject, with citations", 80),
        t("Put recall and faithfulness scores in the README", 30),
      ] },
    ],
  },
  {
    id: "mcp",
    name: "MCP",
    days: [
      { day: 31, topic: "Why MCP exists", check: "Explain MCP in three sentences.", tasks: [
        t("Read the MCP introduction", 40, L.mcp),
        t("Write down the N×M integration problem it solves", 20),
      ] },
      { day: 32, topic: "Architecture", check: "Draw the message sequence of one tool call.", tasks: [
        t("Read about hosts, clients and servers", 40, L.mcpSpec),
        t("Learn JSON-RPC basics and the initialise / capabilities handshake", 40),
      ] },
      { day: 33, topic: "Tools, resources, prompts", check: "Sort 6 features of your app into the right type.", tasks: [
        t("Read the three server building blocks", 40, L.mcp),
        t("Plan which CountDown data should be tools vs resources vs prompts", 30),
      ] },
      { day: 34, topic: "Use an existing server", check: "See a server's tools listed in MCP Inspector.", tasks: [
        t("Run a reference server (filesystem or memory)", 40, L.servers),
        t("Open it in MCP Inspector and call a tool", 40, L.inspector),
      ] },
      { day: 35, topic: "Your first server", check: "Call your own tool from Inspector.", tasks: [
        t("Set up the TypeScript SDK with stdio transport", 40, L.mcpTs),
        t("Add one tool with a zod input schema", 40),
      ] },
      { day: 36, topic: "Tool design", check: "Rewrite a vague tool so the model uses it correctly.", tasks: [
        t("Improve names, descriptions and schemas", 40),
        t("Return clear errors the model can act on", 35),
      ] },
      { day: 37, topic: "Resources", check: "List and read your resource from Inspector.", tasks: [
        t("Expose read-only data with a URI", 40, L.mcpTs),
        t("Add a resource template with a parameter", 35),
      ] },
      { day: 38, topic: "Prompts", check: "Run your prompt from a host.", tasks: [
        t("Add a prompt template with arguments", 40, L.mcpTs),
        t("Test it in Inspector", 25),
      ] },
      { day: 39, topic: "Connect to Claude", check: "Have Claude call your tool in a real chat.", tasks: [
        t("Add your server to Claude Desktop or Claude Code config", 40, L.mcp),
        t("Read the logs and fix one connection problem", 35),
      ] },
      { day: 40, topic: "Real data", check: "Get today's tasks back from a tool.", tasks: [
        t("Read your CountDown data from an export or Supabase (server-side)", 60),
        t("Return today's DSA and learning tasks from a tool", 30),
      ] },
      { day: 41, topic: "HTTP transport", check: "Connect Inspector to your server over HTTP.", tasks: [
        t("Run the server with Streamable HTTP", 50, L.mcpTs),
        t("Note when to use HTTP vs stdio", 20),
      ] },
      { day: 42, topic: "Auth & safety", check: "List your server's risks and how you handle each.", tasks: [
        t("Read the authorization part of the spec", 40, L.mcpSpec),
        t("Make writes ask for confirmation; keep everything else read-only", 40),
      ] },
      { day: 43, topic: "Testing & errors", check: "Explain why logging to stdout breaks a stdio server.", tasks: [
        t("Unit-test your tool handlers", 45),
        t("Add timeouts and log to stderr only", 30),
      ] },
      { day: 44, topic: "A small client", check: "Run the client → LLM → tool loop end to end.", tasks: [
        t("Write a Node client that lists and calls your tools", 45, L.mcpTs),
        t("Feed tool results back to an LLM", 40),
      ] },
      { day: 45, topic: "Mini-build: CountDown MCP v0", build: true, check: "Have Claude plan your day from your real data.", tasks: [
        t("Tools get_today and log_problem, a progress resource, a plan_my_day prompt", 80),
        t("Record a short demo and write the README", 30),
      ] },
    ],
  },
];

export type TrackId = "roadmap" | "plan45";

const makeTrack = (id: TrackId, name: string, path: string, blocks: LearnBlock[]) => {
  const days = blocks.flatMap((b) => b.days);
  return {
    id,
    name,
    path,
    blocks,
    days,
    /** Calendar days from the first day to the last, including free days. */
    length: days.at(-1)!.day,
    total: days.reduce((n, d) => n + d.tasks.length, 0),
  };
};

/** The two plans you can follow. One is active at a time; ticks in the other are kept. */
export const TRACKS = {
  roadmap: makeTrack("roadmap", "8-week roadmap", "tool calling → embeddings → RAG → agents → MCP → capstone", ROADMAP_BLOCKS),
  plan45: makeTrack("plan45", "45-day plan", "fine-tuning → RAG → MCP", LEARN_BLOCKS),
};
export const TRACK_IDS = Object.keys(TRACKS) as TrackId[];

export const trackOf = (s: LearnState) => TRACKS[s.track ?? "roadmap"];
export const startOf = (s: LearnState) => (trackOf(s).id === "roadmap" ? (s.roadStart ?? null) : s.start);

export const dayLabel = (d: LearnDay) => d.label ?? `Day ${d.day}`;

export type LearnItem = LearnTask & { key: string; day: number; label: string; topic: string };

export const dayItems = (d: LearnDay): LearnItem[] =>
  d.tasks.map((x, i) => ({ ...x, key: `${d.id ?? `l${d.day}`}-${i}`, day: d.day, label: dayLabel(d), topic: d.topic }));

/** Where you are in the active plan today. Day can be ≤ 0 when the start date is in the future. */
export function learnStatus(s: LearnState, now: Date) {
  const track = trackOf(s);
  const done = track.days.flatMap(dayItems).filter((x) => s.done[x.key]).length;
  const from = startOf(s);
  const base = { track, done, total: track.total };
  if (!from) {
    return { ...base, started: false, day: 0, expected: 0, today: null, rest: false, todayItems: [] as LearnItem[], overdue: [] as LearnItem[], endDate: null as Date | null };
  }
  const start = parseKey(from);
  const day = daysBetween(start, now) + 1;
  const before = track.days.filter((d) => d.day < day).flatMap(dayItems);
  const today = track.days.find((d) => d.day === day) ?? null;
  return {
    ...base,
    started: true,
    day,
    expected: before.length,
    today,
    /** A free day inside the plan (day 7 of a roadmap week). */
    rest: !today && day >= 1 && day < track.length,
    todayItems: today ? dayItems(today) : [],
    overdue: before.filter((x) => !s.done[x.key]),
    endDate: addDays(start, track.length - 1),
  };
}

export const learnDate = (s: LearnState, day: number) => {
  const from = startOf(s);
  return from ? addDays(parseKey(from), day - 1) : null;
};
export const minsOf = (d: LearnDay) => d.tasks.reduce((n, x) => n + x.mins, 0);

/** Suggested start: 12 Dec 2026 (after the CodeVita pre-qualifier), or today if that has passed. */
export function suggestedStart(today: string) {
  return today < "2026-12-12" ? "2026-12-12" : today;
}

/** Free options first; see each provider's pricing page for current limits. */
export const COSTS = [
  { part: "LLM calls", free: "Free tiers (Google AI Studio, Groq) or local models with Ollama", paid: "Heavy use can hit rate limits" },
  { part: "Fine-tuning", free: "Google Colab free GPU + Unsloth, LoRA/QLoRA on 1–3B models", paid: "Colab Pro only for bigger or longer runs" },
  { part: "Speech-to-text", free: "Chrome's Web Speech API (audio goes to Google) or Whisper locally / in the browser", paid: "Hosted Whisper APIs bill per minute" },
  { part: "Vectors", free: "Local embeddings with Chroma on your computer, or Supabase pgvector's free tier", paid: "Free Supabase projects pause when idle" },
  { part: "Web search", free: "The ddgs package needs no key; Tavily has a free tier", paid: "Search APIs can bill past the free tier" },
  { part: "Video call", free: "Browser camera/mic + public STUN servers", paid: "A TURN server for networks STUN can't get through" },
  { part: "MCP", free: "Open-source SDKs and MCP Inspector", paid: "Claude Code needs a paid Claude plan" },
];
