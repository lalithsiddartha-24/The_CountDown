import { daysBetween, deadline, longDate } from "./dates";
import { sprintToday } from "./dsa";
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
  const [coding, apt, cs, proj] = ps;
  const behind = ps.filter((p) => p.behind).map((p) => p.name);
  const behindText = behind.length ? behind.join(", ") : "nothing, on pace everywhere";
  const next = nextMilestone(d);
  const daysLeft = daysBetween(now, deadline());
  const I = d.inputs;
  const sp = sprintToday(d.dsa, now);
  const lc = (x: { no: number; title: string; pattern: string }) => `LC ${x.no} ${x.title} (${x.pattern})`;
  const sprintLine = sp.st.started
    ? `day ${Math.min(sp.st.day, sp.st.sprint.days)}/${sp.st.sprint.days} of my DSA sprint`
    : "DSA sprint not started yet";
  const todayDsa = [
    ...sp.today.filter((x) => !d.dsa.done[x.key]).map(lc),
    ...sp.overdue.slice(0, 2).map((x) => `${lc(x)} [catch-up]`),
  ];

  switch (id) {
    case "daily":
      return `You are my placement-prep coach. Campus placement deadline: June 1, 2027.
Today is ${longDate(now)}. Days left: ${daysLeft}.

<my_progress>
Coding: ${coding.done}/${coding.total} problems, ${sprintLine} (plan says ~${Math.round(coding.expected)} by now)
Today's DSA from my plan: ${todayDsa.length ? todayDsa.join("; ") : "nothing pending"}
Aptitude: ${apt.done}/40 topics or mocks (pace says ~${Math.round(apt.expected)})
CS fundamentals: ${cs.done}/60 topics (pace says ~${Math.round(cs.expected)}), current subject: ${d.subject}
Projects: ${proj.done}/12 milestones, current milestone: ${next ? `${next.name}, week ${next.index + 1} (${next.title})` : "all milestones done"}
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
Subject: ${d.subject}. Topic: ${I.csTopic || "(topic)"}.

1. Explain the topic simply with a real-world analogy.
2. Give a diagram I can draw quickly on paper.
3. Show how I'd answer in an interview: a 30-second version and a 2-minute version.
4. List 5 follow-up questions interviewers usually ask on this topic.
5. Then quiz me: ask the 5 questions one at a time, grade each answer out of 10, and tell me what was missing.
6. End with a mnemonic and a 3-line revision note.

Where possible, connect the topic to my projects (React, Express, Supabase/PostgreSQL), because interviewers like answers that link to real work.`;

    case "proj":
      return `Be my project mentor. I'm a 3rd-year CS student building AI projects for my placement resume.
Project: ${I.project}.
Stack: React + Vite + Tailwind, Node.js + Express, Supabase (Postgres + pgvector), deployed on Vercel.
Current step: ${projectStep(d, I.project)}.
Problem I'm stuck on (if any): ${I.stuck || "nothing yet"}.

Rules:
- Teach before building: explain what this step does and why it's needed, with an analogy.
- Give code in small pieces. Explain each line: what, why, and what breaks without it.
- After each piece, tell me how to test that it works before moving on.
- If I hit an error, help me debug by reasoning about it, not by rewriting everything.
- End each session with: what I learned (3 lines), the next step, and one interview question about today's work with a model answer.`;

    case "mock":
      return `Run a 30-minute mock placement round: 2 DSA questions (medium), 5 aptitude questions (timed),
3 CS fundamentals questions, and 1 question about my project ${I.project} (${projectStep(d, I.project)}).
Score each part and tell me which pillar to focus on this week.
For context: coding ${coding.done}/${coding.total} in my DSA sprint, aptitude ${apt.done}/40, CS ${cs.done}/60 (on ${d.subject}), projects ${proj.done}/12, ${daysLeft} days left. Behind on: ${behind.length ? behind.join(", ") : "nothing"}.`;
  }
}
