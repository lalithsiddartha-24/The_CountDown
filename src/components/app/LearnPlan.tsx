"use client";

import { Check, ChevronDown, ExternalLink, Hammer, Play } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { dayKey, longDate, parseKey, shortDate } from "@/lib/dates";
import { COSTS, dayItems, dayLabel, type LearnBlock, type LearnDay, type LearnItem, learnDate, learnStatus, minsOf, startOf, suggestedStart, TRACK_IDS, TRACKS, type TrackId, trackOf } from "@/lib/learn";
import { round1 } from "@/lib/pace";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { PaceBar } from "./PaceBar";

const hours = (mins: number) => (mins < 60 ? `${mins} min` : `${round1(mins / 60)} h`);

/** Last block that has begun by this day; the first one before the plan starts. */
const blockAt = (blocks: LearnBlock[], day: number) => Math.max(0, blocks.filter((b) => b.days[0].day <= day).length - 1);

export function TrackPicker() {
  const learn = usePrep((s) => s.data.learn);
  const setTrack = usePrep((s) => s.setTrack);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <ToggleGroup value={[trackOf(learn).id]} onValueChange={(v) => v[0] && setTrack(v[0] as TrackId)} variant="outline" spacing={0} aria-label="Learning plan to follow">
        {TRACK_IDS.map((id) => (
          <ToggleGroupItem key={id} value={id} className="px-4">
            {TRACKS[id].name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="text-sm text-muted-foreground">The plan you pick shows on Today. Ticks in both are kept.</p>
    </div>
  );
}

export function LearnHeader({ now }: { now: Date }) {
  const learn = usePrep((s) => s.data.learn);
  const startLearning = usePrep((s) => s.startLearning);
  const st = learnStatus(learn, now);
  const today = dayKey(now);
  const [pick, setPick] = useState(() => suggestedStart(today));
  const gap = st.done - st.expected;
  const road = st.track.id === "roadmap";
  const waiting = st.started && st.day < 1;

  if (!st.started) {
    return (
      <Card>
        <CardContent className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xl font-semibold">
              {road ? `${st.track.blocks.length} weeks` : `${st.track.length} days`}{" "}
              <span className="text-muted-foreground">· {road ? `${st.total} tasks` : `${st.track.blocks.length} blocks`}</span>
            </p>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              {road
                ? "Starts at week 1, day 3. About 1.5 hours a day, six days a week, with day 7 free to rest or catch up."
                : "About 1.5–2 hours a day, every day."}
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="grid gap-1.5">
              <Label htmlFor="learn-pick" className="eyebrow text-muted-foreground">
                {road ? "Week 1, day 3 is on" : "Day 1 is on"}
              </Label>
              <Input id="learn-pick" type="date" value={pick} min={today} onChange={(e) => e.target.value && setPick(e.target.value)} />
            </div>
            <Button
              size="lg"
              className="h-11 px-5 text-base"
              onClick={() => {
                startLearning(pick);
                toast.success("Learning plan set", { description: `${dayLabel(st.track.days[0])} is ${longDate(parseKey(pick))}.` });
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
        {road ? (
          <Stat label="Week" value={waiting ? "–" : `${blockAt(st.track.blocks, st.day) + 1}`} suffix={`/ ${st.track.blocks.length}`} />
        ) : (
          <Stat label="Day" value={waiting ? "–" : `${Math.min(st.day, st.track.length)}`} suffix={`/ ${st.track.length}`} />
        )}
        <Stat label="Tasks done" value={`${st.done}`} suffix={`/ ${st.total}`} />
        <Stat label="Finishes" value={st.endDate ? shortDate(st.endDate) : "–"} />
        <div className="col-span-3 grid gap-1.5 md:col-span-1">
          <Label htmlFor="learn-start" className="eyebrow text-muted-foreground">
            {road ? "Week 1, day 3 is" : "Day 1 is"}
          </Label>
          <Input id="learn-start" type="date" value={startOf(learn) ?? ""} onChange={(e) => e.target.value && startLearning(e.target.value)} />
        </div>
        <div className="col-span-3 md:col-span-4">
          <Badge variant="outline" className={cn("mb-3", gap < -2 ? "text-destructive" : "text-success")}>
            {waiting
              ? `Starts in ${1 - st.day} ${1 - st.day === 1 ? "day" : "days"}`
              : st.done === st.total
                ? "Complete"
                : gap >= 0
                  ? "On track"
                  : `${-gap} ${-gap === 1 ? "task" : "tasks"} behind`}
          </Badge>
          <PaceBar value={st.done / st.total} pace={st.expected / st.total} color="var(--primary)" />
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
      <div className="eyebrow text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono text-xl font-medium tracking-tight sm:text-2xl">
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
  const first = st.track.days[0];
  const soon = st.day < 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{d ? `Today · ${d.topic}` : soon ? `Coming up · ${first.topic}` : st.rest ? "Today · Free day" : "Today"}</CardTitle>
        <CardDescription>
          {d
            ? `${dayLabel(d)}. About ${hours(minsOf(d))}.${d.build ? " Build day: turn what you learned into something real." : ""}`
            : soon
              ? `${dayLabel(first)} is ${longDate(parseKey(startOf(learn)!))}. Start early if you like.`
              : st.rest
                ? "Nothing new today. Rest, or catch up on anything you missed."
                : "The plan is finished. Go back to anything you ticked without really getting it."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {(d || soon) && <DayBody day={d ?? first} big />}
        {st.overdue.length > 0 && (
          <div>
            <h3 className="eyebrow mb-2 text-destructive">Catch up · {st.overdue.length} from earlier days</h3>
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
      <div className="flex flex-col gap-1 rounded-xl bg-muted/70 px-3.5 py-2.5 text-sm">
        {day.out && (
          <p>
            <span className="font-semibold">Deliverable: </span>
            {day.out}
          </p>
        )}
        <p>
          <span className="font-semibold">{day.out ? "Check yourself: " : "You understand it when you can: "}</span>
          {day.check}
        </p>
      </div>
    </div>
  );
}

export function TaskRow({ item, big, showDay }: { item: LearnItem; big?: boolean; showDay?: boolean }) {
  const done = usePrep((s) => Boolean(s.data.learn.done[item.key]));
  const toggle = usePrep((s) => s.toggleLearnTask);

  return (
    <li className={cn("flex items-start gap-3", big && "rounded-xl border bg-card p-3.5 shadow-xs")}>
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
          "mt-0.5 grid flex-none place-items-center rounded-[6px] border border-ink shadow-xs transition-colors",
          big ? "size-6" : "size-5",
          done ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
        )}
      >
        {done && <Check className={big ? "size-4" : "size-3"} strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn(big ? "text-base" : "text-sm", done && "text-muted-foreground line-through")}>{item.text}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {showDay && <span>{item.label} · {item.topic}</span>}
          <span className="">{item.mins} min</span>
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
  const { blocks } = st.track;
  const road = st.track.id === "roadmap";
  const currentIdx = blockAt(blocks, st.day);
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
        <CardDescription>{road ? "Each week ends with something for your GitHub." : "Fine-tuning, then RAG, then MCP. Each block ends with a mini-build."} Tap a day to see its tasks.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {blocks.map((b, bi) => {
          const items = b.days.flatMap(dayItems);
          const doneN = items.filter((x) => learn.done[x.key]).length;
          const isOpen = open.has(bi);
          const first = learnDate(learn, b.days[0].day);
          const last = learnDate(learn, b.days.at(-1)!.day);
          return (
            <div key={b.id} className={cn("overflow-hidden rounded-xl border", bi === currentIdx && st.started && st.day >= 1 && "border-foreground/20 shadow-(--shadow-soft)")}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => flip(bi)}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2.5 text-left",
                  doneN === items.length ? "bg-success/10" : "bg-card hover:bg-muted/60",
                )}
              >
                <span className="w-6 font-mono text-xs text-muted-foreground">{String(bi + 1).padStart(2, "0")}</span>
                <span className="flex-1 font-semibold">{b.name}</span>
                <span className="eyebrow hidden text-muted-foreground sm:inline">
                  {[!road && `Day ${b.days[0].day}–${b.days.at(-1)!.day}`, first && last && `${shortDate(first)} – ${shortDate(last)}`].filter(Boolean).join(" · ")}
                </span>
                <span className="w-12 text-right font-mono text-xs">
                  {doneN}/{items.length}
                </span>
                <ChevronDown className={cn("size-4 transition-transform", isOpen && "rotate-180")} />
              </button>
              {isOpen && (
                <ul className="enter-content divide-y border-t bg-card">
                  {b.days.map((d) => {
                    const its = dayItems(d);
                    const n = its.filter((x) => learn.done[x.key]).length;
                    const date = learnDate(learn, d.day);
                    const isToday = st.started && d.day === st.day;
                    const late = st.started && d.day < st.day && n < its.length;
                    const shown = openDay === d.day;
                    return (
                      <li key={d.day} className={cn(isToday && "bg-accent border-l-2 border-primary")}>
                        <button
                          type="button"
                          aria-expanded={shown}
                          onClick={() => setOpenDay(shown ? null : d.day)}
                          className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-muted/60"
                        >
                          <span className="eyebrow w-14 flex-none text-muted-foreground">{dayLabel(d).split(" · ").at(-1)}</span>
                          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm font-medium">
                            {d.build && <Hammer className="size-3.5 flex-none text-muted-foreground" aria-label="Mini-build" />}
                            <span className="[overflow-wrap:anywhere]">{d.topic}</span>
                            {isToday && <span className="eyebrow font-medium text-primary">Today</span>}
                            {late && <span className="eyebrow text-destructive">Overdue</span>}
                          </span>
                          <span className="eyebrow hidden text-muted-foreground sm:inline">
                            {date ? shortDate(date) : hours(minsOf(d))}
                          </span>
                          <span className={cn("eyebrow w-8 text-right", n === its.length ? "text-success" : "text-muted-foreground")}>
                            {n}/{its.length}
                          </span>
                        </button>
                        {shown && (
                          <div className="enter-content px-3 pb-4">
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
          You can do either plan and all the projects for free. Free tiers change, so check each provider&apos;s pricing page before you rely on it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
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
