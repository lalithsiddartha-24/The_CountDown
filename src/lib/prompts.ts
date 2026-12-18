import { daysBetween, deadline, longDate } from "./dates";
import { PROJECT_INFO, PROJECTS, type ProjectName } from "./config";
import { coreStatus } from "./core";
import { aptitudeStatus } from "./aptitude/plan";
import { sprintToday } from "./dsa";
import { dayLabel, learnStatus } from "./learn";
import { nextMilestone, pillars, projectStep } from "./pace";
import type { PrepData } from "./types";

export const PROMPT_TABS = [
  { id: "daily", name: "Daily schedule" },
  { id: "dsa", name: "DSA" },
  { id: "apt", name: "Aptitude" },
  { id: "cs", name: "CS fundamentals" },
  { id: "proj", name: "Project" },
  { id: "mock", name: "Sunday mock" },
] as const;

export type PromptId = (typeof PROMPT_TABS)[number]["id"];

/** Your six coach prompts, filled in from the tracker. */
export function buildPrompt(id: PromptId, d: PrepData, now: Date): string {
  const ps = pillars(d, now);
  const pick = (id: string) => ps.find((p) => p.id === id)!;
  const [coding, apt, cs, learn, proj] = ["coding", "apt", "cs", "learn", "proj"].map(pick);
  const behind = ps.filter((p) => p.behind).map((p) => p.name);
  const behindText = behind.length ? behind.join(", ") : "nothing, on pace everywhere";
  const next = nextMilestone(d);
  const daysLeft = daysBetween(now, deadline());
  const I = d.inputs;
  const core = coreStatus(d.core);
  const sp = sprintToday(d.dsa, now);
  const lc = (x: { no: number; title: string; pattern: string }) => `LC ${x.no} ${x.title} (${x.pattern})`;
  const sprintLine = sp.st.started
    ? `day ${Math.min(sp.st.day, sp.st.sprint.days)}/${sp.st.sprint.days} of my DSA sprint`
    : "DSA sprint not started yet";
  const todayDsa = [
    ...sp.today.filter((x) => !d.dsa.done[x.key]).map(lc),
    ...sp.overdue.slice(0, 2).map((x) => `${lc(x)} [catch-up]`),
  ];

  const session = aptitudeStatus(d.aptitude, now).today;
  const aptitudeLine = d.aptitude.start && session
    ? `Day ${session.day} · ${session.title}, Remaining: ${session.items.filter((x) => !d.aptitude.done[x.key]).map((x) => x.title).join(", ") || "none"}`
    : "";
  const ls = learnStatus(d.learn, now);
  const learnLine = !ls.started
    ? "not started yet"
    : ls.day < 1
      ? `starts in ${1 - ls.day} days`
      : ls.today
        ? `${dayLabel(ls.today)}, today: ${ls.today.topic} (${ls.todayItems.filter((x) => !d.learn.done[x.key]).map((x) => x.text).join("; ") || "done"})${ls.overdue.length ? `, ${ls.overdue.length} tasks to catch up` : ""}`
        : ls.rest
          ? `free day in the plan${ls.overdue.length ? `, good for ${ls.overdue.length} tasks to catch up: ${ls.overdue.slice(0, 3).map((x) => x.text).join("; ")}` : ""}`
          : "plan finished";

  switch (id) {
    case "daily":
      return `You are my placement-prep coach. Campus placement deadline: June 1, 2027.
Today is ${longDate(now)}. Days left: ${daysLeft}.

<my_progress>
Coding: ${coding.done}/${coding.total} problems, ${sprintLine} (plan says ~${Math.round(coding.expected)} by now)
Today's DSA from my plan: ${todayDsa.length ? todayDsa.join("; ") : "nothing pending"}
Aptitude: ${apt.done}/${apt.total} ${apt.unit} (pace says ~${Math.round(apt.expected)}) ${aptitudeLine}
CS fundamentals: ${cs.done}/${cs.total} ${cs.unit} (pace says ~${Math.round(cs.expected)}), next lesson: ${core.next?.question ?? "review completed subjects"}
AI learning, ${ls.track.name} (${ls.track.path}): ${learn.done}/${learn.total} tasks, ${learnLine}
Projects: ${proj.done}/${proj.total} milestones, current milestone: ${next ? `${next.name}, step ${next.index + 1} (${next.title})` : "all milestones done"}
Behind on: ${behindText}
</my_progress>

<today>
Free time: ${d.today.free || "(not set)"}${d.today.breaks ? `, ${d.today.breaks}` : ""}
Special: ${d.today.special || "nothing"}
Where I left off: last problem: ${d.leftOff.problem || "(none)"}; last topic: ${d.leftOff.topic || "(none)"}; last project step: ${next ? next.title : "(done)"}
</today>

Make today's schedule as a table (time, pillar, exact task).
Rules:
- Give more time to the pillars I'm behind on.
- Every task must be specific ("LC 238 + 1 similar problem"), not vague ("do arrays").
- Use the DSA problems listed above for the coding slot, in Java.
- Give the learning tasks above a 1.5–2 hour slot; if time is short, keep at least one of them.
- End with a 2-minute checklist of what to log in my countdown app tonight.`;

    case "dsa":
      return `Act as my DSA tutor. I'm preparing for placement coding rounds in Java.
Topic: ${I.dsaTopic || "(topic)"}. Problem: ${I.dsaProblem || "(problem)"}.

Teach me like this, and WAIT for my reply after each step:
1. Restate the problem in simple words, with one small example.
2. Hint 1: a gentle nudge only (which pattern or idea fits?).
3. If I'm still stuck, Hint 2: the approach, without code.
4. If I'm still stuck, Hint 3: pseudocode.
5. Only when I ask, the full Java solution, explained line by line: what it does, why it's needed, and what breaks without it.
6. A visual dry run on a small input, as a table I can draw on paper.
7. Time and space complexity, and why.
8. A mnemonic to remember the pattern, plus 2 similar problems to try next.

If I paste my code, find the bug by hinting where it is. Don't rewrite my code.`;

    case "apt":
      return `Be my aptitude trainer for campus placement tests (TCS, Infosys, Accenture style).
Topic: ${I.aptTopic || "(topic)"}.
My level: ${I.aptLevel}.

1. Teach the core concept in under 10 lines, with the key formulas.
2. Show 2 shortcut tricks used in placement tests, each with a worked example.
3. Give me 10 questions (easy to hard), one at a time. Wait for my answer each time.
4. After each answer: say right or wrong, show the fastest method, and give the time I should aim for (in seconds).
5. At the end: my score, my weak spots, and a one-line formula sheet I can revise from.`;

    case "cs":
      return `Be my CS fundamentals interviewer and teacher for placement interviews.
Subject: ${core.subject}. Topic: ${I.csTopic || core.next?.title || "revision"}.

1. Explain the topic simply with a real-world analogy.
2. Give a diagram I can draw quickly on paper.
3. Show how I'd answer in an interview: a 30-second version and a 2-minute version.
4. List 5 follow-up questions interviewers usually ask on this topic.
5. Then quiz me: ask the 5 questions one at a time, grade each answer out of 10, and tell me what was missing.
6. End with a mnemonic and a 3-line revision note.

Where possible, connect the topic to my projects (React, Express, Supabase/PostgreSQL, and my Python RAG, agent and MCP projects), because interviewers like answers that link to real work.`;

    case "proj": {
      const name = I.project;
      const i = d.projects[name].indexOf(false);
      const needs = i >= 0 ? PROJECT_INFO[name].needs[i] : null;
      return `Be my project mentor and teacher. I'm a 3rd-year CS student building AI projects for my placement resume, and I want to understand every line, not just have working code.

<project>
Name: ${name}${PROJECT_INFO[name].repo ? ` (repo: ${PROJECT_INFO[name].repo})` : ""}
What it is: ${PROJECT_INFO[name].pitch}
Milestones: ${PROJECTS[name].map((t, k) => `${k + 1}. ${t}`).join(" | ")}
Current step: ${projectStep(d, name)}
Where it fits in my 8-week AI roadmap: ${needs ?? "done, polishing"}
Stack: ${STACK[name]}
Stuck on: ${I.stuck || "nothing yet"}
</project>

Rules:
1. Teach the concept first. Before any code, explain the ideas this step needs, picked from: ${CONCEPTS[name]}, in simple words with an analogy and a small diagram I can draw. Ask me 2 quick questions to check I got it, and wait for my answers.
2. Then build in small pieces (one file or function at a time, under ~30 lines). For each line or block: what it does, why it's needed, and what breaks without it.
3. After each piece, tell me exactly how to test it (a command, a print or a browser check) and what I should see. Wait for me to confirm before the next piece.
4. If I hit an error, help me read it and reason about the cause. Don't rewrite everything.
5. Prefer free options: free tiers, local models with Ollama, browser APIs. Say clearly if something would cost money. Never put secret keys in the frontend.
6. End each session with: what I learned (3 lines), the exact next step, and one interview question about today's work with a model answer.`;
    }

    case "mock":
      return `Run a 30-minute mock placement round: 2 DSA questions (medium), 5 aptitude questions (timed),
3 CS fundamentals questions, and 1 question about my project ${I.project} (${projectStep(d, I.project)}).
Score each part and tell me which pillar to focus on this week.
For context: coding ${coding.done}/${coding.total} in my DSA sprint, aptitude ${apt.done}/${apt.total}, CS ${cs.done}/${cs.total} (on ${core.subject}), learning ${learn.done}/${learn.total}, projects ${proj.done}/${proj.total}, ${daysLeft} days left. Behind on: ${behind.length ? behind.join(", ") : "nothing"}.`;
  }
}

const STACK: Record<ProjectName, string> = {
  "Tool-Calling Chatbot": "Python, an LLM API with function calling (Groq free tier), python-dotenv, terminal",
  "Vector Search Pipeline": "Python, sentence-transformers, Chroma, pypdf",
  "RAG Chatbot": "Python, sentence-transformers, Chroma, pypdf, an LLM via a free tier or Ollama, Streamlit, rank_bm25 and a cross-encoder for the upgrade",
  "Agentic RAG Assistant": "Python, my RAG code as a tool, web search (Tavily, Serper or DuckDuckGo), an LLM with function calling",
  "Personal MCP Server": "Python, the official MCP Python SDK, MCP Inspector, Claude Desktop or Cursor",
  "RAG as an MCP Server": "Python, the official MCP Python SDK, my Chroma index and RAG code, MCP Inspector, Claude or Cursor",
  Capstone: "Python, the best parts of my earlier repos (tools, RAG, agent, MCP), Streamlit or similar for the UI",
};

const CONCEPTS: Record<ProjectName, string> = {
  "Tool-Calling Chatbot": "message history and roles, system prompts, function calling, JSON schemas, and the tool loop",
  "Vector Search Pipeline": "embeddings, cosine similarity, chunk size and overlap, vector databases, and metadata",
  "RAG Chatbot": "the RAG flow, grounding and citations, hybrid search, re-ranking, query transformation, and recall@k",
  "Agentic RAG Assistant": "the ReAct loop, routing, step limits, memory, tool errors, and prompt injection from web pages",
  "Personal MCP Server": "MCP and the problem it solves, hosts/clients/servers, tools vs resources, transports, and keeping a server safe",
  "RAG as an MCP Server": "designing tools a model can use well, tool descriptions, ids and errors, and reusing RAG behind MCP",
  Capstone: "architecture choices, error handling, rate limits, evaluation, and explaining the design in an interview",
};
