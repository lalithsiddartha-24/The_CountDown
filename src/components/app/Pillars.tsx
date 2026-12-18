"use client";

import { ArrowRight, Check, ChevronDown, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { COUNTERS, type CounterId, type ProjectName, PROJECT_INFO, PROJECT_NAMES, PROJECTS, TOTALS } from "@/lib/config";
import { dayKey } from "@/lib/dates";
import { nextMilestone, pillars, round1 } from "@/lib/pace";
import { PILLAR_COLOR } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { PaceBar } from "./PaceBar";

const LOG_KEY = { coding: "c", apt: "a", cs: "s", learn: "l" } as const;
/** Pillars ticked off on their own page rather than with + / −. */
const PLAN_LINK = {
  coding: { href: "/dsa", label: "Checklist", note: "Sprint checklist" },
  cs: { href: "/core", label: "Study", note: "Lessons" },
  apt: { href: "/aptitude", label: "Roadmap", note: "Exercises" },
  learn: { href: "/learn", label: "Plan", note: "Day-by-day plan" },
} as const;
type RowId = CounterId | "learn";

export function PillarsSection({ now }: { now: Date }) {
  return (
      <Card>
        <CardHeader className="border-b">
          <CardTitle>Pillars</CardTitle>
          <CardDescription>
            Open a plan to update its checklist. For manual totals, + logs one item today. Click a number to correct it. The tick marks today&apos;s pace.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)_6rem_7rem_6rem_7.5rem] eyebrow gap-4 px-5 pb-2 text-muted-foreground xl:grid">
            <span>Pillar</span>
            <span>Progress</span>
            <span className="text-right">Done</span>
            <span>Status</span>
            <span className="text-right">Per week</span>
            <span className="text-right">Update</span>
          </div>
          <div className="divide-y">
            {COUNTERS.map((c) => (
              <CounterRow key={c.id} id={c.id} now={now} />
            ))}
            <CounterRow id="learn" now={now} />
          </div>
        </CardContent>
      </Card>
  );
}

function CounterRow({ id, now }: { id: RowId; now: Date }) {
  const data = usePrep((s) => s.data);
  const { bump } = usePrep.getState();
  const p = pillars(data, now).find((x) => x.id === id)!;
  const roadmap = id === "apt" && data.aptitude.start;
  const today = data.log[dayKey(now)]?.[roadmap ? "r" : id === "cs" && data.core.start ? "theory" : LOG_KEY[id]] ?? 0;
  const manual = id === "apt" && !roadmap;
  const plan = manual ? null : PLAN_LINK[id];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-4 py-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)_6rem_7rem_6rem_7.5rem]">
      <div className="min-w-0">
        <div className="flex items-center gap-2 font-medium">
          <span className="size-2.5 rounded-full" style={{ background: PILLAR_COLOR[id] }} />
          {p.name}
        </div>
        <div className="mt-0.5 text-xs text-muted-foreground">
          {today ? `+${today} today` : "Nothing logged today"}
          {plan && ` · ${plan.note}`}
          {id === "apt" && !plan && <Link href="/aptitude" className="block underline">Start roadmap</Link>}
        </div>
      </div>

      <div className="col-span-2 row-start-2 flex flex-col gap-2 xl:col-span-1 xl:row-start-auto">
        <PaceBar value={p.done / p.total} pace={p.expected / p.total} color="var(--primary)" />
      </div>

      <div className="hidden text-right xl:block">
        {!manual ? (
          <span className="font-mono text-sm font-medium">{p.done}</span>
        ) : (
          <CountInput key={p.done} id={id} value={p.done} />
        )}
        <span className="text-sm text-muted-foreground"> / {p.total}</span>
      </div>

      <div className="hidden xl:block">
        <StatusBadge gap={p.gap} behind={p.behind} />
      </div>

      <div className="hidden text-right text-sm xl:block">{round1(p.perWeek)}</div>

      <div className="row-start-1 flex items-center justify-end gap-1.5 xl:row-start-auto">
        <span className="mr-1 text-sm xl:hidden">
          {p.done}/{p.total}
        </span>
        {!manual ? (
          // Ticked off item by item on its own page.
          <Button variant="outline" size="sm" render={<Link href={PLAN_LINK[id].href} />} nativeButton={false}>
            {PLAN_LINK[id].label} <ArrowRight />
          </Button>
        ) : (
          <>
            <Button variant="outline" size="icon" aria-label={`Minus one ${p.name}`} onClick={() => bump(id, -1)}>
              <Minus />
            </Button>
            <Button size="icon" aria-label={`Plus one ${p.name}`} onClick={() => bump(id, 1)}>
              <Plus />
            </Button>
          </>
        )}
      </div>

      <div className="col-span-2 flex items-center justify-between text-xs text-muted-foreground xl:hidden">
        <StatusBadge gap={p.gap} behind={p.behind} />
        <span>{round1(p.perWeek)} per week needed</span>
      </div>
    </div>
  );
}

export function StatusBadge({ gap, behind }: { gap: number; behind: boolean }) {
  return (
    <Badge variant="outline" className={cn("", behind ? "text-destructive" : "text-success")}>
      <span className={cn("size-1.5 rounded-full", behind ? "bg-destructive" : "bg-success")} />
      {gap >= 0 ? `${round1(gap)} ahead` : `${round1(-gap)} behind`}
    </Badge>
  );
}

/** Editable total. Keeps a draft so typing "1" on the way to "12" doesn't save. */
function CountInput({ id, value }: { id: CounterId; value: number }) {
  const setCount = usePrep((s) => s.setCount);
  const [draft, setDraft] = useState(String(value));
  return (
    <input
      type="number"
      min={0}
      max={TOTALS[id]}
      aria-label="Total done"
      className="w-12 rounded-md bg-transparent text-right text-sm font-medium outline-none hover:bg-muted focus:bg-muted [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => Number(draft) !== value && setCount(id, Number(draft))}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
}

export function ProjectsCard({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const toggle = usePrep((s) => s.toggleMilestone);
  const next = nextMilestone(data);
  const p = pillars(data, now).find((x) => x.id === "proj")!;
  const [open, setOpen] = useState<ProjectName | null>(next?.name ?? null);

  return (
    <Card id="projects" className="gap-0 pb-0">
      <CardHeader className="gap-3 border-b">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{p.done} of {p.total} milestones</CardTitle>
          <StatusBadge gap={p.gap} behind={p.behind} />
        </div>
        <PaceBar value={p.done / p.total} pace={p.expected / p.total} color="var(--primary)" />
      </CardHeader>
      <CardContent className="divide-y px-0">
        {PROJECT_NAMES.map((name, index) => {
          const steps = data.projects[name];
          const n = steps.filter(Boolean).length;
          const expanded = name === open;
          const current = next?.name === name;
          const info = PROJECT_INFO[name];
          const id = `project-${index}`;
          return (
            <div key={name}>
              <h2>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={id}
                  onClick={() => setOpen(expanded ? null : name)}
                  className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-6"
                >
                  <span className={cn("grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-muted-foreground", current && "bg-accent ring-1 ring-primary/35 text-primary")}>
                    {n === steps.length ? <Check className="size-4 text-success" /> : index + 1}
                  </span>
                  <span className="min-w-0 flex-1 font-medium">
                    {name}
                    {current && !expanded && (
                      <span className="mt-1 block text-xs text-brand-text">Next · {next.title}</span>
                    )}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {n}/{steps.length}<span className="sr-only"> milestones complete</span>
                  </span>
                  <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", expanded && "rotate-180")} />
                </button>
              </h2>
              <div id={id} hidden={!expanded} className="enter-content px-4 pb-4 sm:px-6 sm:pl-16">
                <p className="mb-3 text-sm text-muted-foreground">
                  {info.pitch}
                  {info.repo && <code className="mt-1 block break-all font-mono text-xs">{info.repo}</code>}
                </p>
                <ul className="space-y-1">
                  {PROJECTS[name].map((t, i) => {
                    const on = steps[i];
                    const isNext = current && next.index === i;
                    return (
                      <li key={t}>
                        <button
                          type="button"
                          aria-pressed={on} data-milestone
                          onClick={() => {
                            toggle(name, i);
                            if (!on) toast.success("Milestone completed", { description: `${name}, step ${i + 1}: ${t}` });
                          }}
                          className={cn(
                            "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring",
                            isNext && "bg-primary/5",
                          )}
                        >
                          <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border border-ink", on ? "bg-primary text-primary-foreground" : "bg-card")}>
                            {on && <Check className="size-3" strokeWidth={3} />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={cn(on && "text-muted-foreground line-through")}>{t}</span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">
                              {isNext && <span className="font-semibold text-brand-text">Next · </span>}
                              {info.needs[i]}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
