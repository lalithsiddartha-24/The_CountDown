"use client";

import { Flame } from "lucide-react";
import { motion } from "motion/react";
import { PILLARS } from "@/lib/config";
import { addDays, dayKey } from "@/lib/dates";
import { dayTotal, setLeftOff, type AppState } from "@/lib/store";
import { Card, Field, cn } from "./ui";

const WEEKS = 16;

function Heatmap({ state, today }: { state: AppState; today: Date }) {
  const weekday = (today.getDay() + 6) % 7; // Monday = 0
  const first = addDays(today, -(WEEKS - 1) * 7 - weekday);
  const cells = Array.from({ length: WEEKS * 7 }, (_, i) => addDays(first, i));

  const level = (n: number) => (n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 6 ? 3 : 4);
  const COLORS = [
    "bg-white/[0.04]",
    "bg-emerald-500/25",
    "bg-emerald-500/45",
    "bg-emerald-400/70",
    "bg-emerald-300",
  ];

  return (
    <div>
      <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-1">
        {cells.map((d) => {
          const key = dayKey(d);
          const future = d > today;
          const n = dayTotal(state.log[key]);
          return (
            <div
              key={key}
              title={future ? undefined : `${key}: ${n} logged`}
              className={cn(
                "size-3 rounded-[3px]",
                future ? "opacity-0" : COLORS[level(n)],
                key === dayKey(today) && "ring-1 ring-white/60"
              )}
            />
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-zinc-500">
        Less
        {COLORS.map((c) => (
          <span key={c} className={cn("size-2.5 rounded-[2px]", c)} />
        ))}
        More
      </div>
    </div>
  );
}

export function TonightLog({ state, today, streak }: { state: AppState; today: Date; streak: number }) {
  const todayLog = state.log[dayKey(today)] ?? {};
  const fields = [
    { key: "problem", label: "Last DSA problem", ph: "e.g. LC 238 · Product of Array Except Self" },
    { key: "topic", label: "Last CS / Apt topic", ph: "e.g. DBMS · B+ Trees & Indexing" },
    { key: "step", label: "Next project step", ph: "e.g. Notes RAG · pgvector chunking" },
  ] as const;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.35fr]">
      <Card className="p-5">
        <h3 className="text-sm font-medium text-zinc-100">Where I left off</h3>
        <p className="mt-0.5 text-xs text-zinc-500">Synced automatically with your daily planner prompt.</p>
        <div className="mt-4 space-y-3">
          {fields.map((f) => (
            <Field key={f.key} label={f.label}>
              <input
                className="field"
                placeholder={f.ph}
                value={state.leftOff[f.key]}
                onChange={(e) => setLeftOff(f.key, e.target.value)}
              />
            </Field>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium text-zinc-100">Today&apos;s activity</h3>
            <motion.span
              key={streak}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                streak
                  ? "border-amber-400/25 bg-amber-400/10 text-amber-300"
                  : "border-white/[0.08] bg-white/[0.03] text-zinc-400"
              )}
            >
              <Flame className="size-3" />
              {streak ? `${streak}d streak` : "No streak yet"}
            </motion.span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PILLARS.map((p) => {
              const n = todayLog[p.id] ?? 0;
              return (
                <div
                  key={p.id}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 transition",
                    n > 0 ? "border-white/[0.1] bg-white/[0.04]" : "border-white/[0.05] bg-white/[0.015]"
                  )}
                >
                  <p className="text-[11px] text-zinc-500">{p.short}</p>
                  <p
                    className="mt-0.5 font-mono text-lg font-medium tabular-nums"
                    style={{ color: n > 0 ? p.accent : "rgb(255 255 255 / 0.25)" }}
                  >
                    {n > 0 ? `+${n}` : "0"}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Last {WEEKS} weeks</span>
          </div>
          <Heatmap state={state} today={today} />
        </div>
      </Card>
    </div>
  );
}
