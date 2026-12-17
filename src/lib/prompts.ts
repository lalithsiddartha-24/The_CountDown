import { APTITUDE_SPRINT } from "./aptitude-sprint";
import { APTITUDE_SPRINT_DAYS, PILLARS } from "./config";
import { CS_TOPICS } from "./cs-curriculum";
import { daysLeft, prettyDate } from "./dates";
import { behindPillars, currentPriorityCsSubject, pace } from "./pace";
import type { AppState } from "./store";

export interface PromptInput {
  key: string;
  label: string;
  def: string;
  options?: string[];
  multiline?: boolean;
}

export interface PromptDef {
  id: string;
  name: string;
  blurb: string;
  inputs: PromptInput[];
  text: string;
}

export const PROMPTS: PromptDef[] = [
  {
    id: "planner",
    name: "Daily planner",
    blurb: "Schedule your study block",
    inputs: [
      { key: "freeTime", label: "Free time", def: "5 PM–11 PM, dinner 8–9 PM" },
      { key: "special", label: "Special today", def: "nothing" },
    ],
    text: `You are my placement-prep coach. Campus placement deadline: June 1, 2027.
Today is {date}. Days left: {daysLeft}.

<my_progress>
Coding: {coding}/125 problems (pace says ~{codingPace})
Aptitude (45-day sprint): {aptitude}/${APTITUDE_SPRINT_DAYS} days/topics (next: {nextApt})
CS fundamentals (flow: DBMS → OS → System Design → CN): {cs}/60 topics, active priority: {csSubject} (next: {nextCs})
Projects: {projects}/12 milestones · current: {milestone}
Behind on: {behind}
</my_progress>

<today>
Free time: {freeTime}
Special: {special}
Where I left off: {leftOff}
</today>

Make today's schedule as a clean table (Time | Pillar | Exact Task).
Rules:
- Give priority to pillars I'm behind on.
- Respect my CS sequence: DBMS → OS → System Design → CN (skip OOPs, I study it separately).
- Keep Aptitude concise and high-speed for my <50-day completion target.
- Every task must be concrete ("LC 238 + 1 similar problem"), never vague.`,
  },
  {
    id: "cs",
    name: "CS fundamentals",
    blurb: "Pattern-based theory & interview Q&A",
    inputs: [{ key: "csTopic", label: "Topic", def: "Normalization & BCNF" }],
    text: `Be my CS fundamentals interviewer and teacher for placement interviews.
Priority flow: DBMS → OS → System Design → CN (no OOPs).
Subject: {csSubject}. Topic: {csTopic}.

Teach using systematic, pattern-based theory:
1. Core Mental Model / Pattern (the underlying principle in 3 lines).
2. Key Mechanics & Trade-offs (clean structured bullets + ASCII diagram I can draw on paper).
3. Interview Delivery: a crisp 30-second answer and a deep 2-minute answer.
4. 5 likely follow-up trap questions interviewers ask on this topic.
5. Quiz me on those 5 questions one at a time, grade each out of 10, and show what was missing.

Connect examples to my projects (React, Express, Supabase/PostgreSQL) where natural.`,
  },
  {
    id: "aptitude",
    name: "Aptitude (<50d)",
    blurb: "Speed tricks · TCS · Infosys · Accenture",
    inputs: [
      { key: "aptTopic", label: "Topic", def: "Time & Work" },
      { key: "level", label: "My level", def: "have done basics", options: ["beginner", "have done basics"] },
    ],
    text: `Be my high-speed aptitude trainer for campus placement tests (TCS NQT, Infosys, Accenture style).
I am completing all aptitude prep in under 50 days (45-day sprint).
Topic: {aptTopic}. My level: {level}.

1. Summarize the core concept and exact formulas in under 8 lines.
2. Show 2 fast placement-test shortcuts with worked examples.
3. Give me 10 timed questions (easy to hard), ONE at a time. Wait for my answer.
4. After each answer: grade it, show the fastest 30-second method, and target solve time.
5. End with score, weak spots, and a 3-line revision formula sheet.`,
  },
  {
    id: "dsa",
    name: "DSA tutor",
    blurb: "Pattern hints before code",
    inputs: [
      { key: "topic", label: "Pattern / Topic", def: "sliding window" },
      { key: "problem", label: "Problem (LC number + name)", def: "" },
    ],
    text: `Act as my DSA tutor. I'm preparing for placement coding rounds in Java.
Pattern: {topic}. Problem: {problem}.

Teach step-by-step and WAIT for my reply after each step:
1. Restate the problem simply with one small example.
2. Hint 1: gentle nudge (which pattern fits?).
3. Hint 2 (if stuck): approach without code.
4. Hint 3 (if stuck): clean pseudocode.
5. Only when I ask: full Java solution explained line by line + dry-run table + Time/Space complexity.
6. End with a pattern mnemonic + 2 similar problems.

If I paste my code, point out the bug via hints instead of rewriting everything.`,
  },
  {
    id: "project",
    name: "Project mentor",
    blurb: "Build & explain architecture",
    inputs: [{ key: "stuck", label: "Stuck on (paste error or describe)", def: "nothing yet", multiline: true }],
    text: `Be my project mentor. I'm a 3rd-year CS student building AI projects for my placement resume.
Project: {project}.
Stack: React + Vite + Tailwind, Node.js + Express, Supabase (Postgres + pgvector), deployed on Vercel.
Current milestone: {milestoneOnly}.
Stuck on: {stuck}.

Rules:
- Explain why this step exists before writing code.
- Give code in small testable pieces with clear reasoning.
- If debugging, guide me to the root cause rather than rewriting everything.
- End with 1 likely system-design/project interview question on today's milestone and a model answer.`,
  },
  {
    id: "weekly",
    name: "Weekly mock",
    blurb: "Sundays · 30-minute check",
    inputs: [],
    text: `Run a 30-minute mock placement round:
- 2 DSA pattern questions (medium)
- 5 timed Aptitude questions
- 3 CS fundamentals questions (focus on {csSubject} from DBMS → OS → System Design → CN)
- 1 architecture/trade-off question about my project {project}

Score each part and tell me where to focus this week.
Context: {daysLeft} days until June 1, 2027. Coding {coding}/125, Aptitude {aptitude}/${APTITUDE_SPRINT_DAYS}, CS {cs}/60, Projects {projects}/12. Behind on: {behind}.`,
  },
];

export const inputValue = (s: AppState, i: PromptInput) => s.inputs[i.key] ?? i.def;

export function buildPrompt(p: PromptDef, s: AppState, today: Date) {
  const lo = s.leftOff;
  const leftOff = [lo.problem && `problem: ${lo.problem}`, lo.topic && `topic: ${lo.topic}`, lo.step && `project: ${lo.step}`]
    .filter(Boolean)
    .join("; ");
  const behind = behindPillars(s, today);
  const doneCs = new Set(s.completedCs);
  const nextCsTopic = CS_TOPICS.find((t) => !doneCs.has(t.id));
  const doneApt = new Set(s.completedApt);
  const nextAptDay = APTITUDE_SPRINT.find((d) => !doneApt.has(d.id));
  const activeCs = currentPriorityCsSubject(s.completedCs);

  const values: Record<string, string | number> = {
    date: prettyDate(today),
    daysLeft: daysLeft(today),
    coding: s.counts.coding,
    codingPace: Math.round(pace(PILLARS[0], s, today).expected),
    aptitude: s.counts.aptitude,
    nextApt: nextAptDay ? `Day ${nextAptDay.day}: ${nextAptDay.title}` : "Sprint complete",
    cs: s.counts.cs,
    csSubject: activeCs,
    nextCs: nextCsTopic ? `${nextCsTopic.subject} · ${nextCsTopic.title}` : "All 60 topics complete",
    projects: s.counts.projects,
    project: s.project,
    milestone: `${s.project} — ${s.milestone}`,
    milestoneOnly: s.milestone,
    behind: behind.length ? behind.join(", ") : "nothing, all on pace",
    leftOff: leftOff || "[fill in]",
  };
  p.inputs.forEach((i) => (values[i.key] = inputValue(s, i) || `[${i.label}]`));

  return p.text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}
