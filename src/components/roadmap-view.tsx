"use client";

import { Check, Minus, Plus, Zap } from "lucide-react";
import { motion } from "motion/react";
import { APTITUDE_SPRINT, type AptPhase } from "@/lib/aptitude-sprint";
import { APTITUDE_SPRINT_DAYS, DSA_PATTERNS, PILLARS, PROJECT_MILESTONES, PROJECTS } from "@/lib/config";
import { pace } from "@/lib/pace";
import {
  bumpDsaPattern,
  setField,
  toggleAptDay,
  toggleProjectMilestone,
  type AppState,
  type RoadmapTab,
} from "@/lib/store";
import { Card, cn } from "./ui";

const PHASES: AptPhase[] = [
  "Phase 1 · Core Arithmetic",
  "Phase 2 · Algebra, Counting & DI",
  "Phase 3 · Logical & Verbal",
  "Phase 4 · Speed Mocks (<50d Finish)",
];

function AptitudeSprintSection({ state, today, todayKey }: { state: AppState; today: Date; todayKey: string }) {
  const doneSet = new Set(state.completedApt);
  const aptPillar = PILLARS.find((p) => p.id === "aptitude")!;
  const aptPace = pace(aptPillar, state, today);

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              <Zap className="size-3" />
              Compressed &lt;50-Day Sprint · {APTITUDE_SPRINT_DAYS} Days
            </div>
            <h3 className="mt-2 text-lg font-medium text-zinc-100">
              {state.completedApt.length} / {APTITUDE_SPRINT_DAYS} days completed
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              All Quant, LR, Verbal, DI &amp; company mocks condensed into {APTITUDE_SPRINT_DAYS} focused days ·{" "}
              <span className="font-mono text-zinc-300">{aptPace.daysRemaining}d</span> left in sprint
            </p>
          </div>

          <label className="flex flex-col gap-1 text-[11px] text-zinc-500">
            Sprint started
            <input
              type="date"
              className="field w-auto py-1.5 text-xs"
              value={state.aptStart}
              max={todayKey}
              onChange={(e) => e.target.value && setField("aptStart", e.target.value)}
            />
          </label>
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300"
            initial={{ width: 0 }}
            animate={{ width: `${(state.completedApt.length / APTITUDE_SPRINT_DAYS) * 100}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 22 }}
          />
        </div>
      </Card>

      <div className="space-y-6">
        {PHASES.map((phase) => {
          const days = APTITUDE_SPRINT.filter((d) => d.phase === phase);
          const phaseDone = days.filter((d) => doneSet.has(d.id)).length;
          return (
            <div key={phase} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">{phase}</h4>
                <span className="font-mono text-[11px] text-zinc-500">
                  {phaseDone}/{days.length}
                </span>
              </div>

              <div className="grid gap-2 md:grid-cols-2">
                {days.map((item) => {
                  const done = doneSet.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleAptDay(item.id, todayKey)}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-3.5 text-left transition",
                        done
                          ? "border-emerald-500/20 bg-emerald-500/[0.04]"
                          : "border-white/[0.06] bg-white/[0.015] hover:border-white/[0.12] hover:bg-white/[0.03]"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition",
                          done
                            ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                            : "border-white/[0.15] text-transparent"
                        )}
                      >
                        <Check className="size-3" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={cn("text-sm font-medium", done ? "text-zinc-500 line-through" : "text-zinc-100")}>
                            {item.title}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                            D{String(item.day).padStart(2, "0")}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-400">{item.focus}</p>
                        <p className="mt-1.5 font-mono text-[11px] text-emerald-300/75">{item.shortcut}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DsaPatternsSection({ state, todayKey }: { state: AppState; todayKey: string }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-zinc-100">DSA Pattern Tracker · {state.counts.coding} / 125</h3>
          <p className="text-xs text-zinc-500">Track problems solved across 14 core placement patterns.</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {DSA_PATTERNS.map((p) => {
          const done = state.dsaCounts[p.id] ?? 0;
          const pct = Math.round((done / p.target) * 100);
          return (
            <Card key={p.id} className="card-hover flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-medium text-zinc-100">{p.name}</h4>
                  <span className="font-mono text-xs text-zinc-400">
                    {done}/{p.target}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">{p.hint}</p>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => bumpDsaPattern(p.id, -1, todayKey)}
                    aria-label={`Remove 1 from ${p.name}`}
                    className="grid size-7 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.02] text-zinc-400 transition hover:bg-white/[0.07] hover:text-zinc-100"
                  >
                    <Minus className="size-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => bumpDsaPattern(p.id, 1, todayKey)}
                    aria-label={`Add 1 to ${p.name}`}
                    className="grid size-7 place-items-center rounded-lg border border-white/[0.1] bg-white/[0.05] text-zinc-200 transition hover:bg-white/[0.11]"
                  >
                    <Plus className="size-3" />
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function ProjectsSection({ state, todayKey }: { state: AppState; todayKey: string }) {
  const doneSet = new Set(state.completedProjects);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-medium text-zinc-100">AI Projects · {state.completedProjects.length} / 12</h3>
        <p className="text-xs text-zinc-500">Ship 3 end-to-end portfolio projects, 4 milestones each.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {PROJECTS.map((proj) => {
          const items = PROJECT_MILESTONES.filter((m) => m.project === proj);
          const doneCount = items.filter((m) => doneSet.has(m.id)).length;
          return (
            <Card key={proj} className="flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-medium text-zinc-100">{proj}</h4>
                <span className="font-mono text-xs text-zinc-400">
                  {doneCount}/{items.length}
                </span>
              </div>
              <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-pink-400 to-rose-400 transition-all duration-300"
                  style={{ width: `${(doneCount / items.length) * 100}%` }}
                />
              </div>

              <div className="mt-4 space-y-2">
                {items.map((m) => {
                  const done = doneSet.has(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleProjectMilestone(m.id, todayKey)}
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition",
                        done
                          ? "border-pink-400/20 bg-pink-500/[0.05]"
                          : "border-white/[0.06] bg-white/[0.015] hover:border-white/[0.12]"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid size-4 shrink-0 place-items-center rounded border transition",
                          done
                            ? "border-pink-400/50 bg-pink-500/20 text-pink-300"
                            : "border-white/[0.15] text-transparent"
                        )}
                      >
                        <Check className="size-2.5" />
                      </span>
                      <div>
                        <p className="font-mono text-[10px] text-zinc-500">{m.week}</p>
                        <p className={cn("mt-0.5 text-xs leading-relaxed", done ? "text-zinc-500 line-through" : "text-zinc-200")}>
                          {m.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function RoadmapView({ state, today, todayKey }: { state: AppState; today: Date; todayKey: string }) {
  const tabs: { id: RoadmapTab; label: string; count: string }[] = [
    { id: "aptitude", label: "Aptitude (<50d)", count: `${state.counts.aptitude}/${APTITUDE_SPRINT_DAYS}` },
    { id: "dsa", label: "DSA Patterns", count: `${state.counts.coding}/125` },
    { id: "projects", label: "Projects", count: `${state.counts.projects}/12` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-white/[0.07] bg-white/[0.02] p-1">
          {tabs.map((t) => {
            const active = state.roadmapTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setField("roadmapTab", t.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition",
                  active ? "bg-white/[0.09] text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
                )}
              >
                <span>{t.label}</span>
                <span className="font-mono text-[10px] text-zinc-500">{t.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {state.roadmapTab === "aptitude" && <AptitudeSprintSection state={state} today={today} todayKey={todayKey} />}
      {state.roadmapTab === "dsa" && <DsaPatternsSection state={state} todayKey={todayKey} />}
      {state.roadmapTab === "projects" && <ProjectsSection state={state} todayKey={todayKey} />}
    </div>
  );
}
