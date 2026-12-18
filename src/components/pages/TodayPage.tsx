"use client";

import {
  ArrowUpRight, CalendarDays, Check, ChevronDown, ChevronRight, CircleCheck, CodeXml,
  Calculator, Flame, FolderKanban, GraduationCap, Layers, Minus, NotebookPen, Plus, Undo2,
} from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { aptitudeStatus, sessions } from "@/lib/aptitude/plan";
import { coreStatus } from "@/lib/core";
import { addDays, daysBetween, dayKey, deadline, longDate } from "@/lib/dates";
import { sprintToday } from "@/lib/dsa";
import { activity, nextMilestone, streak } from "@/lib/pace";
import { overall, PILLAR_COLOR } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { ProblemRow } from "../app/DsaSprint";
import { TaskRow, useLearnToday } from "../app/LearnPlan";
import { PaceBar } from "../app/PaceBar";
import { Summit } from "../app/Summit";
import { useNow } from "../shell/AppShell";

export function TodayPage() {
  const now = useNow();
  const left = Math.max(0, daysBetween(now, deadline()));
  const sample = usePrep((s) => s.data.sample);
  const canUndo = usePrep((s) => s.history.length > 0);
  const { startFresh, undo } = usePrep.getState();
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="display text-3xl sm:text-[2.15rem]">Today</h1>
        <time className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm" dateTime={dayKey(now)}>
          <CalendarDays className="hidden size-4 sm:block" />{longDate(now)}
        </time>
      </header>
      <section className="countdown relative flex min-h-40 flex-col justify-center overflow-hidden rounded-[22px] p-6 max-[380px]:px-4 sm:min-h-48 sm:px-9">
        <Summit />
        <div className="relative">
          <p className="text-[10px] font-bold tracking-[.16em] text-brand-text uppercase sm:text-[11px]">Placement countdown</p>
          <p className="display mt-2 text-[2.65rem] max-[380px]:text-4xl sm:text-[3.65rem]">{left} <span className="text-[.65em] tracking-tight">days left</span></p>
          <p className="mt-2 text-[13px] font-medium text-foreground/70 dark:text-foreground/85 max-[380px]:text-xs sm:text-sm">Campus placements · 1 June 2027</p>
        </div>
      </section>
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(264px,32%)] lg:gap-6">
        <Card className="gap-2 py-0">
          <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6">
            <h2 className="display text-xl">Study plan</h2>
            <Button variant="ghost" size="sm" disabled={!canUndo} onClick={undo} className="text-muted-foreground">
              <Undo2 /> Undo
            </Button>
          </div>
          <Checklist now={now} />
          {sample && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/50 px-5 py-3 text-xs text-muted-foreground sm:px-6">
              Previewing sample data
              <button className="font-semibold text-primary hover:underline" onClick={startFresh}>Start with my own numbers</button>
            </div>
          )}
        </Card>
        <div className="grid min-w-0 gap-5 lg:gap-6">
          <Week now={now} />
          <NoteCard now={now} />
        </div>
      </div>
    </>
  );
}

function Checklist({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const { bump, toggleMilestone, startSprint } = usePrep.getState();
  const { st, today, overdue } = sprintToday(data.dsa, now);
  const apt = aptitudeStatus(data.aptitude, now);
  const session = sessions[apt.focus - 1];
  const core = coreStatus(data.core);
  const learn = useLearnToday(now);
  const log = data.log[dayKey(now)];
  const next = nextMilestone(data);
  const pending = today.filter((x) => !data.dsa.done[x.key]);
  const waiting = session.items.filter((x) => !data.aptitude.done[x.key]);
  const [open, setOpen] = useState("");
  const rows: {
    key: keyof typeof PILLAR_COLOR; href: string; icon: typeof Layers; title: string; detail: string;
    complete: boolean; content?: ReactNode;
  }[] = [
    {
      key: "coding", href: "/dsa", icon: CodeXml, title: "DSA sprint",
      detail: !st.started ? "Start with recursion · 30 days" : today.length ? `Day ${st.day} · ${today[0].concept} · ${pending.length} left` : "Revision day",
      complete: st.finished || (today.length > 0 && !pending.length),
      content: !st.started ? <Button size="sm" onClick={() => startSprint(dayKey(now))}>Start the sprint</Button> : (
        <>
          {today.length ? <ul className="space-y-3">{today.map((item) => <ProblemRow key={item.key} item={item} />)}</ul> :
            <p>Revisit a problem you found challenging.</p>}
          {overdue.length > 0 && <Link href="/dsa" className="text-primary">{overdue.length} earlier problems to revisit</Link>}
        </>
      ),
    },
    {
      key: "apt", href: "/aptitude", icon: Calculator, title: "Aptitude",
      detail: apt.day < 1 ? `Starts in ${1 - apt.day} days` : `Day ${session.day} · ${session.title}`,
      complete: !waiting.length,
      content: (
        <>
          <p>{session.items.length - waiting.length}/{session.items.length} done{waiting.length > 0 && ` · Next up: ${waiting[0].title}`}</p>
          {apt.catchUp && <Link className="text-primary" href={`/aptitude?day=${apt.catchUp}`}>{apt.overdue} overdue · Catch up from day {apt.catchUp}</Link>}
          {!data.aptitude.start && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              Manual log
              <Button variant="outline" size="icon-xs" aria-label="Remove one aptitude" disabled={!log?.a} onClick={() => bump("apt", -1)}><Minus /></Button>
              {log?.a ?? 0}
              <Button variant="outline" size="icon-xs" aria-label="Log one aptitude" onClick={() => bump("apt", 1)}><Plus /></Button>
            </div>
          )}
        </>
      ),
    },
    {
      key: "cs", href: "/core", icon: Layers, title: "Core CS",
      detail: core.next ? `${core.subject} · ${core.next.title}` : "All lessons complete",
      complete: Boolean(log?.theory) || !core.next,
    },
    {
      key: "learn", href: "/learn", icon: GraduationCap, title: "AI learning",
      detail: learn.st.today?.topic ?? (!learn.st.started ? "Choose your start date" : learn.startsIn ? `Starts in ${learn.startsIn} days` : learn.st.rest ? "Rest day" : "Review your learning plan"),
      complete: Boolean(learn.st.today && !learn.left),
      content: learn.st.today && (
        <>
          <ul className="space-y-3">{learn.st.todayItems.map((item) => <TaskRow key={item.key} item={item} />)}</ul>
          {learn.st.overdue.length > 0 && <Link href="/learn" className="text-primary">{learn.st.overdue.length} earlier tasks to revisit</Link>}
        </>
      ),
    },
    {
      key: "proj", href: "/projects", icon: FolderKanban, title: "Projects",
      detail: next ? `${next.name} · Step ${next.index + 1}` : "All milestones complete",
      complete: Boolean(log?.p) || !next,
      content: next && <button className="flex items-start gap-2 text-left" onClick={() => toggleMilestone(next.name, next.index)}>
        <span className="mt-0.5 size-4 shrink-0 rounded border border-ink" />{next.title}
      </button>,
    },
  ];
  return (
    <ul className="divide-y px-5 pb-2 sm:px-6">
      {rows.map(({ key, href, icon: Icon, title, detail, complete, content }) => (
        <li key={key}>
          <div className="flex items-center gap-2">
            <Link href={href} className="group flex min-w-0 flex-1 items-center gap-3 py-[17px] sm:gap-4">
              <span style={{ color: PILLAR_COLOR[key], background: `color-mix(in srgb, ${PILLAR_COLOR[key]} 10%, transparent)` }}
                className="grid size-10 shrink-0 place-items-center rounded-xl transition-transform group-hover:scale-105 dark:shadow-[inset_0_0_0_1px_#ffffff0d] sm:size-11">
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[15px] font-semibold group-hover:text-primary">{title}
                  {complete && <CircleCheck aria-label="Done today" className="size-4 text-success" />}
                </span>
                <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{detail}</span>
              </span>
              {!content && <ChevronRight className="mx-2 size-4 shrink-0 text-muted-foreground" />}
            </Link>
            {content && <Button variant="ghost" size="icon-sm" aria-expanded={open === key} aria-label={`Quick actions for ${title}`}
              onClick={() => setOpen(open === key ? "" : key)}>
              <ChevronDown className={cn("text-muted-foreground transition-transform", open === key && "rotate-180")} />
            </Button>}
          </div>
          {open === key && content && <div className="enter-content flex flex-col items-start gap-3 pb-5 text-sm sm:pl-[60px]">
            {content}
            <Link className="inline-flex items-center gap-1 font-medium text-primary hover:underline" href={href}>Open {title}<ArrowUpRight className="size-4" /></Link>
          </div>}
        </li>
      ))}
    </ul>
  );
}

function Week({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const run = streak(data.log, now, dayKey);
  const done = overall(data, now).done;
  const monday = addDays(now, -((now.getDay() + 6) % 7));
  return (
    <Card className="gap-5">
      <CardContent>
        <div className="flex items-center justify-between gap-2">
          <h2 className="display text-lg">This week</h2>
          <span className="flex items-center gap-1 text-xs font-semibold"><Flame className="size-4 fill-orange-100 text-orange-500 dark:fill-orange-300/20 dark:text-orange-300" />{run} day streak</span>
        </div>
        <div className="my-5 flex justify-between gap-1">
          {Array.from({ length: 7 }, (_, i) => {
            const date = addDays(monday, i);
            const today = dayKey(date) === dayKey(now);
            const logged = activity(data.log[dayKey(date)]);
            return <div key={i} className="flex flex-col items-center gap-2" title={`${longDate(date)} · ${logged} logged`}>
              <span className="text-[11px] text-muted-foreground">{"MTWTFSS"[i]}</span>
              <span className={cn("grid size-7 place-items-center rounded-full text-xs font-medium", logged ? "bg-brand text-white dark:text-primary-foreground" : "bg-muted text-muted-foreground", today && "ring-1 ring-primary ring-offset-2 ring-offset-card")}>
                {logged ? <Check className="size-3.5" /> : date.getDate()}
              </span>
            </div>;
          })}
        </div>
        <Link href="/progress" className="group block border-t pt-4">
          <span className="mb-3 flex items-center justify-between text-[13px] font-medium group-hover:text-primary">
            Overall progress <span className="inline-flex items-center gap-1">{Math.round(done)}% <ArrowUpRight className="size-3.5" /></span>
          </span>
          <PaceBar value={done / 100} color="var(--primary)" className="h-1.5" />
        </Link>
      </CardContent>
    </Card>
  );
}

function NoteCard({ now }: { now: Date }) {
  const note = usePrep((s) => s.data.log[dayKey(now)]?.note ?? "");
  const setNote = usePrep((s) => s.setNote);
  return (
    <Card>
      <CardContent className="grid gap-3">
        <label htmlFor="today-note" className="display flex items-center gap-2 text-lg">
          <NotebookPen className="size-[17px] text-muted-foreground" /> Daily note
        </label>
        <Textarea id="today-note" className="min-h-32 resize-none border-transparent bg-muted/60 p-3.5 leading-relaxed shadow-none"
          placeholder="What do you want to remember for tomorrow?" value={note} onChange={(e) => setNote(e.target.value)} />
      </CardContent>
    </Card>
  );
}
