"use client";

import { useState } from "react";
import { pillars, round1 } from "@/lib/pace";
import { usePrep } from "@/store/usePrep";
import { Card } from "../ui/card";

export function ProgressRings({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const plans = pillars(data, now).map((p) => ({
    ...p, name: p.id === "coding" ? "DSA" : p.id === "learn" ? "Learn" : p.name,
    percent: round1(100 * p.done / p.total),
  }));
  const [selected, select] = useState(0);
  const [hovered, hover] = useState<number | null>(null);
  const active = hovered ?? selected;
  const plan = plans[active];

  return (
    <Card className="gap-3 px-4 sm:px-6">
      <h2 className="text-base font-semibold">Study progress</h2>
      <div className="ring-summary" onMouseLeave={() => hover(null)}>
        <svg viewBox="-110 -110 220 220" aria-hidden="true">
          {plans.map(({ id, done, total }, i) => {
            const radius = 101 - 12 * i;
            return (
              <g key={id} transform="rotate(-90)" fill="none" strokeWidth="8"
                onMouseEnter={() => hover(i)} onMouseLeave={() => hover(null)} onClick={() => select(i)}
                className="cursor-pointer">
                <circle r={radius} stroke={i === active ? "#193549" : "var(--border)"} />
                <circle r={radius} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - Math.min(1, done / total)}
                  strokeLinecap={done ? "round" : "butt"} stroke={i === active ? "var(--primary)" : "silver"}
                  className="transition-[stroke-dashoffset,stroke] duration-500" />
              </g>
            );
          })}
          <text y="-8" textAnchor="middle" fill="var(--foreground)" className="font-mono text-lg">{plan.percent}%</text>
          <text y="14" textAnchor="middle" fill="var(--muted-foreground)" className="text-xs">{plan.name}</text>
        </svg>
        <div className="grid gap-1">
          {plans.map(({ name, id, done, total, percent, unit }, i) => (
            <button key={id} className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-left hover:bg-muted"
              data-highlight={i === active} aria-pressed={selected === i}
              onMouseEnter={() => hover(i)} onMouseLeave={() => hover(null)}
              onFocus={() => select(i)} onClick={() => select(i)}>
              <span className="flex-1 font-medium">{name}</span>
              <span className="font-mono text-xs text-muted-foreground">{done}/{total}<span className="sr-only"> {unit}</span></span>
              <span className="w-14 text-right font-mono text-[13px]">{percent}%</span>
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}
