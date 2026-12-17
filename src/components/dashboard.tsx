"use client";

import { AnimatePresence, motion } from "motion/react";
import { DEADLINE_LABEL, PILLARS } from "@/lib/config";
import { useNowMinutes } from "@/lib/clock";
import { dayKey, daysLeft, prettyDate } from "@/lib/dates";
import { behindPillars, pace, streak } from "@/lib/pace";
import { resetAll, setField, useAppState, type AppView } from "@/lib/store";
import { Countdown } from "./countdown";
import { CsTheoryView } from "./cs-theory-view";
import { PillarCard } from "./pillar-card";
import { PromptStudio } from "./prompt-studio";
import { RoadmapView } from "./roadmap-view";
import { TonightLog } from "./tonight-log";
import { SectionHeading, cn } from "./ui";

const NAV_VIEWS: { id: AppView; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "cs", label: "CS Theory" },
  { id: "roadmap", label: "Roadmaps" },
  { id: "prompts", label: "Prompts" },
];

function Header({
  left,
  view,
  onSelect,
}: {
  left?: number;
  view?: AppView;
  onSelect?: (v: AppView) => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#09090b]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-[min(1080px,calc(100%-1.5rem))] items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelect?.("overview")}
          className="flex items-center gap-2.5 text-sm font-medium tracking-tight text-zinc-100"
        >
          <span className="size-2 rounded-full bg-emerald-400" />
          <span className="hidden sm:inline">The Count Starts</span>
        </button>

        {view && onSelect && (
          <nav className="flex items-center gap-0.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1" aria-label="Views">
            {NAV_VIEWS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className={cn(
                    "relative rounded-lg px-3 py-1 text-xs font-medium transition",
                    active ? "text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="top-nav-pill"
                      className="absolute inset-0 rounded-lg bg-white/[0.08]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        <div className="flex items-center">
          {left !== undefined ? (
            <span className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-300">
              T−{left}d
            </span>
          ) : (
            <span className="h-6 w-14 rounded-lg skeleton" />
          )}
        </div>
      </div>
    </header>
  );
}

export function DashboardSkeleton() {
  return (
    <>
      <Header />
      <main className="mx-auto w-[min(1080px,calc(100%-1.5rem))] flex-1 py-12">
        <div className="mx-auto mb-10 h-24 max-w-lg rounded-2xl skeleton" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p) => (
            <div key={p.id} className="h-48 rounded-2xl skeleton" />
          ))}
        </div>
      </main>
    </>
  );
}

export function Dashboard() {
  const state = useAppState();
  const now = useNowMinutes();
  if (!state || now === null) return <DashboardSkeleton />;

  const today = new Date(now);
  const todayKey = dayKey(today);
  const behind = behindPillars(state, today);
  const paces = PILLARS.map((p) => pace(p, state, today));
  const totalDone = paces.reduce((a, p) => a + p.done, 0);
  const totalAll = PILLARS.reduce((a, p) => a + p.total, 0);
  const overallPct = Math.round((totalDone / totalAll) * 100);

  return (
    <>
      <Header left={daysLeft(today)} view={state.view} onSelect={(v) => setField("view", v)} />

      <main className="mx-auto w-[min(1080px,calc(100%-1.5rem))] flex-1 py-8 sm:py-10">
        <AnimatePresence mode="wait">
          {state.view === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="space-y-12"
            >
              {/* Hero Countdown */}
              <section className="flex flex-col items-center pt-2 text-center">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                  Placement Deadline · {DEADLINE_LABEL}
                </p>

                <Countdown />

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-400">
                  <span>{prettyDate(today)}</span>
                  <span className="text-zinc-700">·</span>
                  {behind.length ? (
                    <span className="text-rose-300">Behind on {behind.join(", ")}</span>
                  ) : (
                    <span className="text-emerald-300">All pillars on pace</span>
                  )}
                </div>

                <div className="mt-5 w-full max-w-sm">
                  <div className="mb-1.5 flex justify-between font-mono text-[11px] text-zinc-500">
                    <span>Overall progress</span>
                    <span>
                      {totalDone}/{totalAll} ({overallPct}%)
                    </span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      className="h-full rounded-full bg-zinc-200"
                      initial={{ width: 0 }}
                      animate={{ width: `${overallPct}%` }}
                      transition={{ type: "spring", stiffness: 90, damping: 20 }}
                    />
                  </div>
                </div>
              </section>

              {/* 4 Minimalist Pillar Cards */}
              <section aria-labelledby="pillars">
                <SectionHeading
                  id="pillars"
                  eyebrow="01 · Pillars"
                  title="Core Focus"
                  aside={
                    <label className="flex items-center gap-2 text-xs text-zinc-500">
                      Started
                      <input
                        type="date"
                        className="field w-auto py-1 text-xs"
                        value={state.start}
                        max={todayKey}
                        onChange={(e) => e.target.value && setField("start", e.target.value)}
                      />
                    </label>
                  }
                />
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {PILLARS.map((p, i) => (
                    <PillarCard key={p.id} pillar={p} pace={paces[i]} state={state} today={todayKey} index={i} />
                  ))}
                </div>
              </section>

              {/* Today Log & Consistency */}
              <section aria-labelledby="log">
                <SectionHeading id="log" eyebrow="02 · Daily Check-in" title="Continuity & Streak" />
                <TonightLog state={state} today={today} streak={streak(state, today)} />
              </section>
            </motion.div>
          )}

          {state.view === "cs" && (
            <motion.div
              key="cs"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              <CsTheoryView state={state} today={todayKey} />
            </motion.div>
          )}

          {state.view === "roadmap" && (
            <motion.div
              key="roadmap"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              <RoadmapView state={state} today={today} todayKey={todayKey} />
            </motion.div>
          )}

          {state.view === "prompts" && (
            <motion.div
              key="prompts"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              <SectionHeading
                eyebrow="Coach Studio"
                title="Tailored AI Prompts"
                aside={<span className="text-xs text-zinc-500">Auto-filled from your live progress.</span>}
              />
              <PromptStudio state={state} today={today} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mx-auto flex w-[min(1080px,calc(100%-1.5rem))] flex-wrap items-center justify-between gap-2 border-t border-white/[0.05] py-5 text-xs text-zinc-600">
        <span>Saved locally in this browser.</span>
        <button
          type="button"
          onClick={() => confirm("Reset all progress and logs saved in this browser?") && resetAll()}
          className="text-zinc-500 transition hover:text-rose-300"
        >
          Reset data
        </button>
      </footer>
    </>
  );
}
