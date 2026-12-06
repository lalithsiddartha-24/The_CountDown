"use client";

import { Check, ChevronDown, ExternalLink, Hammer, Play } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dayKey, longDate, parseKey, shortDate } from "@/lib/dates";
import { COSTS, dayItems, LEARN_BLOCKS, LEARN_LENGTH, type LearnDay, type LearnItem, learnDate, learnStatus, minsOf, suggestedStart } from "@/lib/learn";
import { round1 } from "@/lib/pace";
import { PILLAR_COLOR } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { PaceBar } from "./PaceBar";

const hours = (mins: number) => (mins < 60 ? `${mins} min` : `${round1(mins / 60)} h`);

export function LearnHeader({ now }: { now: Date }) {
  const learn = usePrep((s) => s.data.learn);
  const startLearning = usePrep((s) => s.startLearning);
  const st = learnStatus(learn, now);
  const today = dayKey(now);
  const [pick, setPick] = useState(() => suggestedStart(today));
  const gap = st.done - st.expected;
  const waiting = st.started && st.day < 1;

  if (!st.started) {
    return (
      <Card>
        <CardContent className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="display text-4xl">
              {LEARN_LENGTH} days <span className="text-brand-text">· 3 blocks</span>
            </p>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              About 1.5–2 hours a day. 12 Dec is suggested, right after the CodeVita round, so the DSA sprint gets your full focus this week.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="grid gap-1.5">
              <Label htmlFor="learn-pick" className="eyebrow text-muted-foreground uppercase">
                Day 1
              </Label>
              <Input id="learn-pick" type="date" value={pick} min={today} onChange={(e) => e.target.value && setPick(e.target.value)} />
            </div>
            <Button
              size="lg"
              className="h-11 px-5 text-base"
              onClick={() => {
                startLearning(pick);
                toast.success("Learning plan set", { description: `Day 1 is ${longDate(parseKey(pick))}.` });
              }}
            >
              <Play /> Set start date
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="grid grid-cols-3 gap-5 md:grid-cols-4">
        <Stat label="Day" value={waiting ? "–" : `${Math.min(st.day, LEARN_LENGTH)}`} suffix={`/ ${LEARN_LENGTH}`} />
        <Stat label="Tasks done" value={`${st.done}`} suffix={`/ ${st.total}`} />
        <Stat label="Finishes" value={st.endDate ? shortDate(st.endDate) : "–"} />
        <div className="col-span-3 grid gap-1.5 md:col-span-1">
          <Label htmlFor="learn-start" className="eyebrow text-muted-foreground uppercase">
            Day 1 is
          </Label>
          <Input id="learn-start" type="date" value={learn.start ?? ""} onChange={(e) => e.target.value && startLearning(e.target.value)} />
        </div>
        <div className="col-span-3 md:col-span-4">
          <Badge variant="outline" className={cn("mb-3 tabular-nums", gap < -2 ? "text-destructive" : "text-success")}>
            {waiting
              ? `Starts in ${1 - st.day} ${1 - st.day === 1 ? "day" : "days"}`
              : st.done === st.total
                ? "Complete"
                : gap >= 0
                  ? "On track"
                  : `${-gap} ${-gap === 1 ? "task" : "tasks"} behind`}
          </Badge>
          <PaceBar value={st.done / st.total} pace={st.expected / st.total} color={PILLAR_COLOR.learn} />
          <p className="mt-2 text-xs text-muted-foreground">
            {waiting
              ? "You can read ahead any time: ticking a task early counts."
              : "The tick is where the plan says you should be. Missed a day? Do its tasks first, then today's."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div>
      <div className="eyebrow text-muted-foreground uppercase">{label}</div>
      <div className="display mt-1 text-3xl tabular-nums sm:text-4xl">
        {value}
        {suffix && <span className="ml-1 text-base text-muted-foreground sm:text-xl">{suffix}</span>}
      </div>
    </div>
  );
}

export function LearnTodayCard({ now }: { now: Date }) {
  const learn = usePrep((s) => s.data.learn);
  const st = learnStatus(learn, now);
  if (!st.started) return null;
  const d = st.today;
  const first = LEARN_BLOCKS[0].days[0];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{d ? `Today · Day ${d.day}: ${d.topic}` : st.day < 1 ? `Coming up · Day 1: ${first.topic}` : "Today"}</CardTitle>
        <CardDescription>
          {d
            ? `About ${hours(minsOf(d))}.${d.build ? " Mini-build day: put the block together." : ""}`
            : st.day < 1
              ? `Starts ${longDate(parseKey(learn.start!))}. Here's day 1 if you want a head start.`
              : "The 45 days are done. Go back to anything you ticked without really getting it."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {(d || st.day < 1) && <DayBody day={d ?? first} big />}
        {st.overdue.length > 0 && (
          <div>
            <h3 className="eyebrow mb-2 text-destructive uppercase">Catch up · {st.overdue.length} from earlier days</h3>
            <ul className="flex flex-col gap-2">
              {st.overdue.slice(0, 4).map((x) => (
                <TaskRow key={x.key} item={x} showDay />
              ))}
            </ul>
            {st.overdue.length > 4 && <p className="mt-2 text-xs text-muted-foreground">+{st.overdue.length - 4} more in the plan below.</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DayBody({ day, big }: { day: LearnDay; big?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {dayItems(day).map((x) => (
          <TaskRow key={x.key} item={x} big={big} />
        ))}
      </ul>
      <p className="border-l-4 border-ink bg-muted/60 px-3 py-2 text-sm">
        <span className="font-semibold">You understand it when you can: </span>
        {day.check}
      </p>
    </div>
  );
}

export function TaskRow({ item, big, showDay }: { item: LearnItem; big?: boolean; showDay?: boolean }) {
  const done = usePrep((s) => Boolean(s.data.learn.done[item.key]));
  const toggle = usePrep((s) => s.toggleLearnTask);

  return (
    <li className={cn("flex items-start gap-3", big && "border-2 border-ink bg-card p-3")}>
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`Mark “${item.text}” as ${done ? "not done" : "done"}`}
        onClick={() => {
          toggle(item.key);
          if (!done) toast.success("Learning task done", { description: item.text });
        }}
        className={cn(
          "mt-0.5 grid flex-none place-items-center border-2 border-ink transition-colors",
          big ? "size-6" : "size-4.5",
          done ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
        )}
      >
        {done && <Check className={big ? "size-4" : "size-3"} strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn(big ? "text-base" : "text-sm", done && "text-muted-foreground line-through")}>{item.text}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {showDay && <span>Day {item.day} · {item.topic}</span>}
          <span className="tabular-nums">{item.mins} min</span>
          {item.url && (
            <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-2 hover:underline">
              {new URL(item.url).hostname.replace(/^www\./, "")}
              <ExternalLink className="size-3 opacity-60" />
            </a>
          )}
        </p>
      </div>
    </li>
  );
}

export function LearnPlanCard({ now }: { now: Date }) {
  const learn = usePrep((s) => s.data.learn);
  const st = learnStatus(learn, now);
  const currentIdx = Math.max(0, LEARN_BLOCKS.findIndex((b) => b.days.some((d) => d.day === st.day)));
  const [open, setOpen] = useState<Set<number>>(() => new Set([currentIdx]));
  const [openDay, setOpenDay] = useState<number | null>(() => (st.today ? st.today.day : null));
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
        <CardDescription>Fine-tuning, then RAG, then MCP. Each block ends with a mini-build. Tap a day to see its tasks.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {LEARN_BLOCKS.map((b, bi) => {
          const items = b.days.flatMap(dayItems);
          const doneN = items.filter((x) => learn.done[x.key]).length;
          const isOpen = open.has(bi);
          const first = learnDate(learn, b.days[0].day);
          const last = learnDate(learn, b.days.at(-1)!.day);
          return (
            <div key={b.id} className={cn("border-2 border-ink", bi === currentIdx && st.started && st.day >= 1 && "shadow-[3px_3px_0_0_var(--primary)]")}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => flip(bi)}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2.5 text-left",
                  doneN === items.length ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
                )}
              >
                <span className="eyebrow w-6 opacity-60">{String(bi + 1).padStart(2, "0")}</span>
                <span className="flex-1 font-semibold">{b.name}</span>
                <span className="eyebrow hidden opacity-70 sm:inline">
                  Day {b.days[0].day}–{b.days.at(-1)!.day}
                  {first && last && ` · ${shortDate(first)} – ${shortDate(last)}`}
                </span>
                <span className="eyebrow w-12 text-right tabular-nums">
                  {doneN}/{items.length}
                </span>
                <ChevronDown className={cn("size-4 transition-transform", isOpen && "rotate-180")} />
              </button>
              {isOpen && (
                <ul className="divide-y border-t-2 border-ink bg-card">
                  {b.days.map((d) => {
                    const its = dayItems(d);
                    const n = its.filter((x) => learn.done[x.key]).length;
                    const date = learnDate(learn, d.day);
                    const isToday = st.started && d.day === st.day;
                    const late = st.started && d.day < st.day && n < its.length;
                    const shown = openDay === d.day;
                    return (
                      <li key={d.day} className={cn(isToday && "bg-primary/10")}>
                        <button
                          type="button"
                          aria-expanded={shown}
                          onClick={() => setOpenDay(shown ? null : d.day)}
                          className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-muted/60"
                        >
                          <span className="eyebrow w-14 flex-none text-muted-foreground uppercase">Day {d.day}</span>
                          <span className="flex min-w-0 flex-1 items-center gap-2 text-sm font-medium">
                            {d.build && <Hammer className="size-3.5 flex-none text-brand-text" aria-label="Mini-build" />}
                            <span className="line-clamp-2 sm:truncate">{d.topic}</span>
                            {isToday && <span className="eyebrow bg-foreground px-1.5 text-background">Today</span>}
                            {late && <span className="eyebrow text-destructive">Overdue</span>}
                          </span>
                          <span className="eyebrow hidden text-muted-foreground sm:inline">
                            {date ? shortDate(date) : hours(minsOf(d))}
                          </span>
                          <span className={cn("eyebrow w-8 text-right tabular-nums", n === its.length ? "text-success" : "text-muted-foreground")}>
                            {n}/{its.length}
                          </span>
                        </button>
                        {shown && (
                          <div className="px-3 pb-4">
                            <DayBody day={d} />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function CostCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>What this costs</CardTitle>
        <CardDescription>
          You can do the whole plan and all three projects for free. Free tiers change, so check each provider&apos;s pricing page before you rely on it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y-2 divide-dashed divide-border">
          {COSTS.map((c) => (
            <li key={c.part} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
              <span className="font-semibold">{c.part}</span>
              <span className="text-sm">
                {c.free}
                <span className="block text-xs text-muted-foreground">Watch out: {c.paid}</span>
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

/** For the Today page: today's learning tasks, or how long until day 1. */
export function useLearnToday(now: Date) {
  const learn = usePrep((s) => s.data.learn);
  const st = learnStatus(learn, now);
  const left = st.todayItems.filter((x) => !learn.done[x.key]).length;
  const startsIn = st.started && st.day < 1 ? 1 - st.day : 0;
  return { st, left, startsIn };
}
