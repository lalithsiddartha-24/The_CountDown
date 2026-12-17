"use client";

import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { motion } from "motion/react";
import { type Pillar } from "@/lib/config";
import { STATUS_LABEL, currentPriorityCsSubject, type Pace } from "@/lib/pace";
import { bump, setField, type AppState } from "@/lib/store";
import { cn } from "./ui";

const STATUS_STYLE = {
  on: "text-zinc-300 bg-white/[0.05] border-white/[0.08]",
  ahead: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
  done: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
  behind: "text-rose-300 bg-rose-500/10 border-rose-500/20",
} as const;

export function PillarCard({
  pillar,
  pace,
  state,
  today,
  index,
}: {
  pillar: Pillar;
  pace: Pace;
  state: AppState;
  today: string;
  index: number;
}) {
  const pct = Math.min(100, Math.round((pace.done / pillar.total) * 100));
  const pacePct = Math.min(100, Math.max(0, (pace.expected / pillar.total) * 100));

  const subtitle =
    pillar.id === "cs"
      ? `Next: ${currentPriorityCsSubject(state.completedCs)}`
      : pillar.id === "aptitude"
        ? `${pace.daysRemaining}d left · <50d sprint`
        : pillar.id === "projects"
          ? state.project
          : "14 core patterns";

  const openTarget = () => {
    if (pillar.id === "cs") {
      setField("csSubject", currentPriorityCsSubject(state.completedCs));
      setField("view", "cs");
      return;
    }
    setField("roadmapTab", pillar.id === "aptitude" ? "aptitude" : pillar.id === "projects" ? "projects" : "dsa");
    setField("view", "roadmap");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.04 * index, duration: 0.25, ease: "easeOut" }}
      className="card card-hover flex flex-col justify-between rounded-2xl p-5"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full" style={{ backgroundColor: pillar.accent }} />
            <h3 className="text-sm font-medium text-zinc-100">{pillar.name}</h3>
          </div>
          <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", STATUS_STYLE[pace.status])}>
            {STATUS_LABEL[pace.status]}
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-3xl font-semibold tracking-tight text-zinc-50">{pace.done}</span>
            <span className="text-xs text-zinc-500">/ {pillar.total}</span>
          </div>
          <span className="font-mono text-xs text-zinc-500">{pct}%</span>
        </div>

        {/* Minimal progress bar with pace marker */}
        <div className="relative mt-3 h-1.5 w-full rounded-full bg-white/[0.06]">
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${pillar.accent}, ${pillar.accentTo})` }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 22 }}
          />
          {pacePct > 0 && pacePct < 100 && (
            <span
              title={`Expected today: ${pace.expected.toFixed(1)}`}
              className="absolute top-1/2 h-3 w-0.5 -translate-y-1/2 rounded-full bg-white/60"
              style={{ left: `${pacePct}%` }}
            />
          )}
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
          <span className="truncate">{subtitle}</span>
          <span className="shrink-0 font-mono">{pace.perDay.toFixed(1)}/d</span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/[0.05] pt-3.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => bump(pillar.id, -1, today)}
            aria-label={`Remove one from ${pillar.name}`}
            className="grid size-8 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.02] text-zinc-400 transition hover:bg-white/[0.07] hover:text-zinc-100 active:scale-95"
          >
            <Minus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => bump(pillar.id, 1, today)}
            aria-label={`Add one to ${pillar.name}`}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.06] px-2.5 text-xs font-medium text-zinc-100 transition hover:bg-white/[0.11] active:scale-95"
          >
            <Plus className="size-3.5" />
            <span>Log</span>
          </button>
        </div>

        <button
          type="button"
          onClick={openTarget}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-100"
        >
          <span>Open</span>
          <ArrowUpRight className="size-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
