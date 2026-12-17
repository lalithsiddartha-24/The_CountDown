"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, ChevronDown, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { CS_SUBJECTS, type CsSubject } from "@/lib/config";
import { CS_SUBJECT_META, CS_TOPICS, type CsTopic } from "@/lib/cs-curriculum";
import { currentPriorityCsSubject } from "@/lib/pace";
import { setField, toggleCsTopic, type AppState } from "@/lib/store";
import { Card, cn } from "./ui";

type FilterMode = "all" | "pending" | "done";

function TopicItem({
  topic,
  done,
  expanded,
  onToggleExpand,
  onToggleDone,
}: {
  topic: CsTopic;
  done: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onToggleDone: () => void;
}) {
  const [showAnswers, setShowAnswers] = useState(true);

  return (
    <div
      className={cn(
        "rounded-xl border transition-colors",
        expanded
          ? "border-white/[0.12] bg-white/[0.03]"
          : "border-white/[0.06] bg-white/[0.015] hover:border-white/[0.1]"
      )}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onToggleDone}
          aria-label={`Mark ${topic.title} as ${done ? "incomplete" : "complete"}`}
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-md border transition",
            done
              ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-300"
              : "border-white/[0.15] bg-transparent text-transparent hover:border-white/30"
          )}
        >
          <Check className="size-3" />
        </button>

        <button
          type="button"
          onClick={onToggleExpand}
          className="flex flex-1 items-center justify-between gap-3 text-left"
        >
          <span className={cn("text-sm font-medium transition", done ? "text-zinc-500 line-through decoration-zinc-700" : "text-zinc-100")}>
            {topic.title}
          </span>
          <ChevronDown
            className={cn("size-4 shrink-0 text-zinc-500 transition-transform duration-200", expanded && "rotate-180 text-zinc-300")}
          />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-white/[0.06] px-4 py-4 text-sm">
              {/* Mental Model */}
              <div className="rounded-xl border border-indigo-400/15 bg-indigo-500/[0.06] px-3.5 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-indigo-300/80">Core Pattern / Mental Model</p>
                <p className="mt-1 text-[13px] leading-relaxed text-zinc-200">{topic.mentalModel}</p>
              </div>

              {/* Mechanics */}
              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">Key Theory & Mechanics</p>
                <ul className="space-y-1.5 text-[13px] leading-relaxed text-zinc-300">
                  {topic.theoryPoints.map((pt, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="mt-2 size-1 shrink-0 rounded-full bg-zinc-500" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interview Q&A */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">Interview Questions</p>
                  <button
                    type="button"
                    onClick={() => setShowAnswers((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] text-zinc-400 transition hover:text-zinc-200"
                  >
                    {showAnswers ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                    {showAnswers ? "Hide answers" : "Self-test: show answers"}
                  </button>
                </div>
                <div className="space-y-2">
                  {topic.interviewQuestions.map((qa, idx) => (
                    <div key={idx} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
                      <p className="text-[13px] font-medium text-zinc-200">Q: {qa.q}</p>
                      {showAnswers && <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-400">{qa.a}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CsTheoryView({ state, today }: { state: AppState; today: string }) {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const doneSet = new Set(state.completedCs);
  const prioritySubject = currentPriorityCsSubject(state.completedCs);
  const activeSubject: CsSubject = state.csSubject;
  const meta = CS_SUBJECT_META[activeSubject];

  const subjectTopics = CS_TOPICS.filter((t) => t.subject === activeSubject);
  const visibleTopics = subjectTopics.filter((t) => {
    if (filter === "done") return doneSet.has(t.id);
    if (filter === "pending") return !doneSet.has(t.id);
    return true;
  });

  // Group by pattern preserving order
  const patterns = Array.from(new Set(visibleTopics.map((t) => t.pattern)));
  const subjectDoneCount = subjectTopics.filter((t) => doneSet.has(t.id)).length;

  return (
    <div className="space-y-6">
      {/* Sequential Flow Stepper: DBMS -> OS -> System Design -> CN */}
      <Card className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">
            Sequential Flow · DBMS → OS → System Design → CN
          </p>
          <span className="text-xs text-zinc-400">
            Total completed: <span className="font-mono text-zinc-100">{state.completedCs.length}/60</span>
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-4">
          {CS_SUBJECTS.map((subj, idx) => {
            const list = CS_TOPICS.filter((t) => t.subject === subj);
            const doneCount = list.filter((t) => doneSet.has(t.id)).length;
            const complete = doneCount === list.length;
            const active = activeSubject === subj;
            const isPriority = prioritySubject === subj;

            return (
              <div key={subj} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setField("csSubject", subj);
                    setExpandedId(null);
                  }}
                  className={cn(
                    "relative flex w-full flex-col rounded-xl border px-3.5 py-2.5 text-left transition",
                    active
                      ? "border-indigo-400/40 bg-indigo-500/10"
                      : "border-white/[0.06] bg-white/[0.015] hover:border-white/[0.12]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-zinc-500">0{idx + 1}</span>
                    {complete ? (
                      <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                        Done
                      </span>
                    ) : isPriority ? (
                      <span className="rounded-full bg-indigo-400/20 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300">
                        Priority
                      </span>
                    ) : null}
                  </div>
                  <span className={cn("mt-1 text-sm font-medium", active ? "text-white" : "text-zinc-300")}>{subj}</span>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-indigo-400 transition-all duration-300"
                        style={{ width: `${(doneCount / list.length) * 100}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-zinc-500">
                      {doneCount}/{list.length}
                    </span>
                  </div>
                </button>
                {idx < CS_SUBJECTS.length - 1 && <ArrowRight className="hidden size-3.5 shrink-0 text-zinc-700 sm:block" />}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Active Subject Header & Filter */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-indigo-300/80">{meta.subtitle}</p>
          <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-zinc-100">
            {activeSubject} · {subjectDoneCount}/{subjectTopics.length}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">{meta.focus}</p>
        </div>

        <div className="inline-flex rounded-xl border border-white/[0.07] bg-white/[0.02] p-1">
          {(["all", "pending", "done"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFilter(m)}
              className={cn(
                "rounded-lg px-3 py-1 text-xs font-medium capitalize transition",
                filter === m ? "bg-white/[0.09] text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              {m === "pending" ? "To study" : m}
            </button>
          ))}
        </div>
      </div>

      {/* Pattern-grouped topics */}
      {patterns.length === 0 ? (
        <Card className="p-8 text-center text-sm text-zinc-500">
          {filter === "pending" ? `All ${activeSubject} topics completed. Move to the next stage!` : "No topics match this filter."}
        </Card>
      ) : (
        <div className="space-y-6">
          {patterns.map((patternName) => {
            const items = visibleTopics.filter((t) => t.pattern === patternName);
            return (
              <div key={patternName} className="space-y-2.5">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">{patternName}</h3>
                <div className="space-y-2">
                  {items.map((topic) => (
                    <TopicItem
                      key={topic.id}
                      topic={topic}
                      done={doneSet.has(topic.id)}
                      expanded={expandedId === topic.id}
                      onToggleExpand={() => setExpandedId((cur) => (cur === topic.id ? null : topic.id))}
                      onToggleDone={() => toggleCsTopic(topic.id, today)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
