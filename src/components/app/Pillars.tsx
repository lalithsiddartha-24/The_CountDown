"use client";

import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { COUNTERS, type CounterId, PROJECT_INFO, PROJECT_NAMES, PROJECTS, SUBJECTS, type Subject, TOTALS } from "@/lib/config";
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
          <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)_6rem_7rem_6rem_7.5rem] eyebrow gap-4 px-5 pb-2 text-muted-foreground lg:grid">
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
  const { bump, setSubject } = usePrep.getState();
  const p = pillars(data, now).find((x) => x.id === id)!;
  const roadmap = id === "apt" && data.aptitude.start;
  const today = data.log[dayKey(now)]?.[roadmap ? "r" : LOG_KEY[id]] ?? 0;
  const manual = id === "cs" || (id === "apt" && !roadmap);
  const plan = manual ? null : PLAN_LINK[id];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-4 py-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)_6rem_7rem_6rem_7.5rem]">
      <div className="min-w-0">
        <div className="flex items-center gap-2 font-medium">
          <span className="size-2.5 rounded-full" style={{ background: PILLAR_COLOR[id] }} />
          {p.name}
        </div>
        <div className="mt-0.5 text-xs text-muted-foreground">
          {today ? `+${today} today` : "Nothing logged today"}
          {id === "cs" && ` · ${data.subject}`}
          {plan && ` · ${plan.note}`}
          {id === "apt" && !plan && <Link href="/aptitude" className="block underline">Start roadmap</Link>}
        </div>
      </div>

      <div className="col-span-2 row-start-2 flex flex-col gap-2 lg:col-span-1 lg:row-start-auto">
        <PaceBar value={p.done / p.total} pace={p.expected / p.total} color={PILLAR_COLOR[id]} />
        {id === "cs" && (
          <ToggleGroup
            value={[data.subject]}
            onValueChange={(v) => v[0] && setSubject(v[0] as Subject)}
            variant="outline"
            size="sm"
            spacing={0}
            aria-label="Current CS subject"
          >
            {SUBJECTS.map((s) => (
              <ToggleGroupItem key={s} value={s} className="px-3 text-xs">
                {s}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </div>

      <div className="hidden text-right lg:block">
        {!manual ? (
          <span className="text-sm font-medium">{p.done}</span>
        ) : (
          <CountInput key={p.done} id={id} value={p.done} />
        )}
        <span className="text-sm text-muted-foreground"> / {p.total}</span>
      </div>

      <div className="hidden lg:block">
        <StatusBadge gap={p.gap} behind={p.behind} />
      </div>

      <div className="hidden text-right text-sm lg:block">{round1(p.perWeek)}</div>

      <div className="row-start-1 flex items-center justify-end gap-1.5 lg:row-start-auto">
        <span className="mr-1 text-sm lg:hidden">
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

      <div className="col-span-2 flex items-center justify-between text-xs text-muted-foreground lg:hidden">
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

  return (
    <Card id="projects">
      <CardHeader className="border-b">
        <CardTitle>Projects</CardTitle>
        <CardDescription>Build in order. Each milestone shows the roadmap days that teach it. Tick it when it works end to end.</CardDescription>
        <CardAction className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{p.done} / {p.total}</span>
          <StatusBadge gap={p.gap} behind={p.behind} />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {PROJECT_NAMES.map((name) => {
          const steps = data.projects[name];
          const n = steps.filter(Boolean).length;
          return (
            <div key={name} className="flex flex-col gap-3 md:last:odd:col-span-2 xl:last:odd:col-span-3">
              <div className="flex items-baseline justify-between">
                <h3 className="font-medium">{name}</h3>
                <span className="text-xs text-muted-foreground">{n}/{steps.length}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {PROJECT_INFO[name].pitch}
                {PROJECT_INFO[name].repo && <code className="mt-1 block font-mono text-[11px]">{PROJECT_INFO[name].repo}</code>}
              </p>
              <PaceBar value={n / steps.length} color={PILLAR_COLOR.proj} />
              <ul className="flex flex-col">
                {PROJECTS[name].map((t, i) => {
                  const on = steps[i];
                  const isNext = next?.name === name && next.index === i;
                  return (
                    <li key={t}>
                      <button
                        aria-pressed={on}
                        onClick={() => {
                          toggle(name, i);
                          if (!on) toast.success("Milestone completed", { description: `${name}, step ${i + 1}: ${t}` });
                        }}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-muted",
                          isNext && "bg-muted/60",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-4.5 flex-none place-items-center rounded-[6px] border border-ink shadow-xs",
                            on ? "bg-primary text-primary-foreground" : "bg-card",
                          )}
                        >
                          {on && <Check className="size-3" strokeWidth={3} />}
                        </span>
                        <span className="flex-1">
                          <span className={cn(on && "text-muted-foreground line-through")}>
                            <span className="text-muted-foreground">{i + 1}.</span> {t}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {PROJECT_INFO[name].needs[i]}
                          </span>
                        </span>
                        {isNext && (
                          <Badge variant="secondary" className="text-[10px]">
                            Next
                          </Badge>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
