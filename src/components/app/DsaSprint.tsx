"use client";

import { Check, ChevronDown, ExternalLink, Flag, Lock, Play, Trophy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addDays, dayKey, longDate, shortDate } from "@/lib/dates";
import { NEXT_TARGET, perDayOn, type PlanDay, type PlanItem, planDate, problemUrl, REVISION, type Sprint, sprintStatus, sprintToday } from "@/lib/dsa";
import { round1 } from "@/lib/pace";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { PaceBar } from "./PaceBar";

export function SprintHeader({ now }: { now: Date }) {
  const dsa = usePrep((s) => s.data.dsa);
  const startSprint = usePrep((s) => s.startSprint);
  const st = sprintStatus(dsa, now);
  const gap = st.done - st.expected;
  const today = dayKey(now);

  return (
    <Card>

      <CardContent>
        {!st.started ? (
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xl font-semibold">
                {st.total} problems <span className="text-muted-foreground">in {st.sprint.days} days</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {paceText(st.sprint)} Start today and the target date is{" "}
                <span className="font-medium text-foreground">{longDate(addDays(now, st.sprint.days - 1))}</span>.
              </p>
            </div>
            <Button
              size="lg"
              className="h-11 px-5 text-base"
              onClick={() => {
                startSprint(today);
                toast.success("Sprint started", { description: `Day 1 of ${st.sprint.days}. ${perDayOn(st.sprint, 1)} problems today.` });
              }}
            >
              <Play /> Start the sprint today
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-5 md:grid-cols-4">
            <Stat label="Day" value={`${Math.min(st.day, st.sprint.days)}`} suffix={`/ ${st.sprint.days}`} />
            <Stat label="Solved" value={`${st.done}`} suffix={`/ ${st.total}`} />
            <Stat label="Target date" value={st.endDate ? shortDate(st.endDate) : "–"} />
            <div className="col-span-3 grid gap-1.5 md:col-span-1">
              <Label htmlFor="sprint-start" className="eyebrow text-muted-foreground">
                Started on
              </Label>
              <Input
                id="sprint-start"
                type="date"
                value={dsa.start ?? ""}
                max={today}
                onChange={(e) => e.target.value && startSprint(e.target.value)}
              />
            </div>
            <div className="col-span-3 md:col-span-4">
              <Badge variant="outline" className={cn("mb-3", gap < -1 ? "text-destructive" : "text-success")}>
                {st.finished ? "Complete" : gap >= 0 ? (gap === 0 ? "On track" : `${gap} ahead of plan`) : `${-gap} behind plan`}
              </Badge>
              <PaceBar value={st.done / st.total} pace={st.expected / st.total} color="var(--chart-1)" />
              <p className="mt-2 text-xs text-muted-foreground">
                {st.finished
                  ? "Every problem in this sprint is solved."
                  : st.day > st.sprint.days
                    ? `The ${st.sprint.days} days are up. Finish the last ${st.total - st.done}, then plan the next target.`
                    : `The tick is where the plan says you should be. ${round1((st.total - st.done) / Math.max(1, st.sprint.days - st.day + 1))} a day from here finishes on time.`}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Stat({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div>
      <div className="eyebrow text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono text-xl font-medium tracking-tight sm:text-2xl">
        {value}
        {suffix && <span className="ml-1 text-xl text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}

export function DsaTodayCard({ now }: { now: Date }) {
  const dsa = usePrep((s) => s.data.dsa);
  const { st, overdue } = sprintToday(dsa, now);
  const todayPlan = st.plan[st.day - 1];

  return (
    <Card className="xl:col-span-3">
      <CardHeader>
        <CardTitle>{todayPlan ? `Today · Day ${todayPlan.day}` : "Today"}</CardTitle>
        <CardDescription>
          {todayPlan?.items.length
            ? `${todayPlan.concept}${st.sprint.boost && todayPlan.day <= st.sprint.boost.days ? ` · ${st.sprint.boost.why}, ${st.sprint.boost.perDay} today` : ""}. Solve in Java, then tick it off.`
            : todayPlan
              ? "Revision day: no new problems."
              : "No new problems are planned for today."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {todayPlan && todayPlan.items.length > 0 && (
          <ul className="flex flex-col gap-2">
            {todayPlan.items.map((x) => (
              <ProblemRow key={x.key} item={x} big />
            ))}
          </ul>
        )}
        {overdue.length > 0 && (
          <div>
            <h3 className="eyebrow mb-2 text-destructive">Catch up · {overdue.length} left from earlier days</h3>
            <ul className="flex flex-col gap-2">
              {overdue.slice(0, 4).map((x) => (
                <ProblemRow key={x.key} item={x} />
              ))}
            </ul>
            {overdue.length > 4 && (
              <p className="mt-2 text-xs text-muted-foreground">+{overdue.length - 4} more in the plan below.</p>
            )}
          </div>
        )}
        {!todayPlan?.items.length && overdue.length === 0 && (
          <p className="text-sm text-muted-foreground">You&apos;re clear. {REVISION_TIP}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function NextTarget({ now }: { now: Date }) {
  const dsa = usePrep((s) => s.data.dsa);
  const st = sprintStatus(dsa, now);
  return (
    <Card className="xl:col-span-2">
      <CardHeader>
        <CardTitle>Next target</CardTitle>
        <CardDescription>What comes after this sprint.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <div className={cn("flex items-start gap-3 rounded-xl border border-dashed border-input bg-muted/40 p-4", st.finished && "border-solid bg-primary text-primary-foreground")}>
          {st.finished ? <Trophy className="mt-0.5 size-5 flex-none" /> : <Lock className="mt-0.5 size-5 flex-none" />}
          <div>
            <div className="display text-lg">{NEXT_TARGET.name}</div>
            <p className={cn("mt-1 text-sm", !st.finished && "text-muted-foreground")}>{NEXT_TARGET.note}</p>
          </div>
        </div>
        <ul className="mt-auto flex flex-col gap-1.5 text-sm">
          <li className="flex items-center gap-2">
            <Flag className="size-4 text-muted-foreground" /> Finish {st.total - st.done} more to unlock it
          </li>
          <li className="flex items-center gap-2">
            <Check className="size-4 text-muted-foreground" /> Redo each concept&apos;s last problem a week later, without notes
          </li>
        </ul>
      </CardContent>
    </Card>
  );
}

export function PlanCard({ now }: { now: Date }) {
  const dsa = usePrep((s) => s.data.dsa);
  const st = sprintStatus(dsa, now);
  // Group days by concept: each concept is a block of days.
  const groups: { concept: string; days: PlanDay[] }[] = [];
  for (const d of st.plan) {
    const g = groups.at(-1);
    if (g && g.concept === d.concept) g.days.push(d);
    else groups.push({ concept: d.concept, days: [d] });
  }
  const currentIdx = Math.max(0, st.started ? groups.findIndex((g) => g.days.some((d) => d.day === st.day)) : 0);
  const [open, setOpen] = useState<Set<number>>(() => new Set([currentIdx]));
  const flip = (i: number) =>
    setOpen((o) => {
      const n = new Set(o);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Full plan</CardTitle>
        <CardDescription>{paceText(st.sprint)} Tap a concept to open it.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {groups.map((g, gi) => {
          const items = g.days.flatMap((d) => d.items);
          const solved = items.filter((x) => dsa.done[x.key]).length;
          const revision = g.concept === REVISION;
          const complete = !revision && solved === items.length;
          const isOpen = open.has(gi);
          const first = planDate(dsa, g.days[0].day);
          const last = planDate(dsa, g.days.at(-1)!.day);
          return (
            <div key={g.concept} className={cn("overflow-hidden rounded-xl border", gi === currentIdx && st.started && "border-foreground/20 shadow-(--shadow-soft)")}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => flip(gi)}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2.5 text-left",
                  complete ? "bg-success/10" : "bg-card hover:bg-muted/60",
                )}
              >
                <span className="w-6 font-mono text-xs text-muted-foreground">{String(gi + 1).padStart(2, "0")}</span>
                <span className="flex-1 font-semibold">{g.concept}</span>
                <span className="eyebrow hidden text-muted-foreground sm:inline">
                  Day {g.days[0].day}–{g.days.at(-1)!.day}
                  {first && last && ` · ${shortDate(first)} – ${shortDate(last)}`}
                </span>
                <span className="w-12 text-right font-mono text-xs">{revision ? "" : `${solved}/${items.length}`}</span>
                <ChevronDown className={cn("size-4 transition-transform", isOpen && "rotate-180")} />
              </button>
              {isOpen && (
                <div className="enter-content divide-y border-t bg-card">
                  {g.days.map((d) => {
                    const date = planDate(dsa, d.day);
                    const isToday = st.started && d.day === st.day;
                    const late = st.started && d.day < st.day && d.items.some((x) => !dsa.done[x.key]);
                    return (
                      <div key={d.day} className={cn("px-3 py-3", isToday && "bg-accent border-l-2 border-primary")}>
                        <div className="eyebrow mb-2 flex items-center gap-2 text-muted-foreground">
                          Day {d.day}
                          {date && <span>· {shortDate(date)}</span>}
                          {isToday && <span className="font-medium text-primary">Today</span>}
                          {late && <span className="text-destructive">Overdue</span>}
                        </div>
                        {d.items.length ? (
                          <ul className="flex flex-col gap-2">
                            {d.items.map((x) => (
                              <ProblemRow key={x.key} item={x} />
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-muted-foreground">{REVISION_TIP}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function ProblemRow({ item, big, compact }: { item: PlanItem; big?: boolean; compact?: boolean }) {
  const done = usePrep((s) => Boolean(s.data.dsa.done[item.key]));
  const started = usePrep((s) => Boolean(s.data.dsa.start));
  const toggle = usePrep((s) => s.toggleProblem);
  const label = `LC ${item.no} ${item.title}`;

  return (
    <li className={cn("flex items-start gap-3", big && "rounded-xl border bg-card p-3.5 shadow-xs", compact && "py-1")}>
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`Mark ${label} as ${done ? "not solved" : "solved"}`}
        disabled={!started}
        onClick={() => {
          toggle(item.key, label);
          if (!done) toast.success("Solved", { description: label });
        }}
        className={cn(
          "mt-0.5 grid flex-none place-items-center rounded-[6px] border border-ink shadow-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40",
          big ? "size-6" : "size-5",
          done ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
        )}
      >
        {done && <Check className={big ? "size-4" : "size-3"} strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <a
            href={problemUrl(item)}
            target="_blank"
            rel="noreferrer"
            className={cn(
              "inline-flex max-w-full items-center gap-1 font-medium underline-offset-2 hover:text-primary hover:underline",
              big ? "text-base" : "text-sm",
              done && "text-muted-foreground line-through",
            )}
          >
            <span className="font-mono text-xs text-muted-foreground">{item.no}.</span>
            {item.title}
            <ExternalLink className="size-3 flex-none opacity-50" />
          </a>
          <Badge variant="outline" className="text-muted-foreground font-normal">
            {item.diff}
          </Badge>
        </div>
        {!compact && <p className="mt-0.5 text-xs text-muted-foreground">{item.pattern}</p>}
      </div>
    </li>
  );
}

const REVISION_TIP = "Redo the last problem of a few concepts without notes, timed.";

/** "3 a day for the first 6 days (CodeVita week), then 2 a day." */
function paceText(s: Sprint) {
  return s.boost
    ? `${s.boost.perDay} a day for the first ${s.boost.days} days (${s.boost.why}), then ${s.perDay} a day, with revision days at the end.`
    : `${s.perDay} problems a day, concepts in order.`;
}
