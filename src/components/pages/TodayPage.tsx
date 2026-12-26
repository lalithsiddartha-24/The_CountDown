"use client";

import {
  ArrowUpRight, ChartNoAxesColumn, CalendarDays, Check, ChevronDown, CircleDashed, CircleCheck, CodeXml,
  Calculator, Flame, FolderKanban, GraduationCap, Layers, Minus, NotebookPen, Plus, Undo2,
} from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { aptitudeStatus, sessions } from "@/lib/aptitude/plan";
import { PROJECT_TOTAL, type PillarId } from "@/lib/config";
import { coreStatus } from "@/lib/core";
import { addDays, dayKey, longDate } from "@/lib/dates";
import { reviewQueue } from "@/lib/revisions";
import { dsaPlan } from "@/lib/dsa";
import { activity, milestonesDone, nextMilestone, streak } from "@/lib/pace";
import { overall } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { useSync } from "@/lib/sync";
import { usePrep } from "@/store/usePrep";
import { ProblemRow } from "../app/DsaSprint";
import { TaskRow, useLearnToday } from "../app/LearnPlan";
import { PaceBar } from "../app/PaceBar";
import { Countdown } from "../app/Countdown";
import { useNow } from "../shell/AppShell";

export function TodayPage() {
  const now = useNow();
  const sample = usePrep((s) => s.data.sample);
  const canUndo = usePrep((s) => s.history.length > 0);
  const { startFresh, undo } = usePrep.getState();
  const data = usePrep((s) => s.data);
  const { bump, toggleMilestone } = usePrep.getState();
  const st = dsaPlan(data.dsa, now);
  const { today } = st;
  const apt = aptitudeStatus(data.aptitude, now);
  const session = sessions[apt.focus - 1];
  const core = coreStatus(data.core);
  const learn = useLearnToday(now);
  const log = data.log[dayKey(now)];
  const next = nextMilestone(data);
  const dsaDue = reviewQueue(data.dsa, now).due.length;
  const learnDue = reviewQueue(data.learn, now).due.length;
  const pending = today.filter((x) => !data.dsa.done[x.key]);
  const waiting = session.items.filter((x) => !data.aptitude.done[x.key]);
  const [open, setOpen] = useState("");
  // Manual totals still count in Progress. These bars describe the checklists.
  const plans = {
    coding: st,
    apt,
    cs: { done: core.completed, total: core.total },
    learn: learn.st,
    proj: { done: milestonesDone(data), total: PROJECT_TOTAL },
  };
  const rows: {
    key: PillarId; href: string; icon: typeof Layers; title: string; detail: string;
    left: number; started: boolean; complete: boolean; content?: ReactNode;
  }[] = [
    {
      key: "coding", href: "/dsa", icon: CodeXml, title: "DSA · A2Z",
      detail: st.finished ? "Sheet complete" : `${pending[0]?.concept ?? "Daily goal met"} · ${st.pace.daily}/day`,
      left: pending.length, started: st.done > 0,
      complete: !pending.length,
      content: <ul className="space-y-3">{today.map((item) => <ProblemRow key={item.key} item={item} />)}</ul>,
    },
    {
      key: "apt", href: "/aptitude", icon: Calculator, title: "Aptitude",
      detail: apt.day < 1 ? `Starts in ${1 - apt.day} days` : `Day ${session.day} · ${session.title}`,
      left: data.aptitude.start && apt.today ? waiting.length : 0, started: Boolean(data.aptitude.start),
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
      left: core.next && !log?.theory ? 1 : 0, started: Boolean(data.core.start),
      complete: Boolean(log?.theory) || !core.next,
    },
    {
      key: "learn", href: "/learn", icon: GraduationCap, title: "AI learning",
      detail: learn.st.today?.topic ?? (!learn.st.started ? "Choose your start date" : learn.startsIn ? `Starts in ${learn.startsIn} days` : learn.st.rest ? "Rest day" : "Review your learning plan"),
      left: learn.left, started: learn.st.started,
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
      left: next && !log?.p ? 1 : 0, started: plans.proj.done > 0,
      complete: Boolean(log?.p) || !next,
      content: next && <button className="flex items-start gap-2 text-left" onClick={() => toggleMilestone(next.name, next.index)}>
        <span className="mt-0.5 size-4 shrink-0 rounded border border-ink" />{next.title}
      </button>,
    },
  ];
  const remaining = rows.reduce((sum, row) => sum + row.left, 0);
  const priority = rows.find((row) => row.left > 0);
  const run = streak(data.log, now, dayKey);
  const metrics = [
    { label: "Completed", value: activity(log), icon: CircleCheck, tone: "text-success" },
    { label: "Remaining", value: remaining, icon: CircleDashed, tone: "" },
    { label: "Day streak", value: run, icon: Flame, tone: "" },
    { label: "Overall", value: Math.round(overall(data, now).done) + "%", icon: ChartNoAxesColumn, tone: "" },
  ];

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="display text-[28px]">Today</h1>
        <time className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm" dateTime={dayKey(now)}>
          <CalendarDays className="hidden size-4 sm:block" />{longDate(now)}
        </time>
      </header>
      <Card className="gap-0 py-0">
        <Countdown timeline={{ start: data.start, now }} />
        <dl className="grid grid-cols-4 divide-x border-t py-4" aria-label="Daily overview">
          {metrics.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-3">
              <dt className="flex items-center gap-1.5 text-[11px] text-muted-foreground min-[375px]:text-xs md:text-sm">
                <Icon className={cn("size-4 max-sm:hidden", tone)} />{label}
              </dt>
              <dd className="font-mono text-lg font-medium"><span className="stat-change" key={value}>{value}</span></dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="dashboard-grid">
        <Card className="min-w-0 gap-0 py-0">
          <div className="flex items-center justify-between border-b px-4 py-4 sm:px-6">
            <h2 className="text-base font-semibold">Study plan</h2>
            <Button variant="ghost" size="sm" disabled={!canUndo} onClick={undo} className="text-muted-foreground">
              <Undo2 /> Undo
            </Button>
          </div>
          {(dsaDue > 0 || learnDue > 0) && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b px-4 py-3 text-sm sm:px-6">
              <span className="text-muted-foreground">Revision due</span>
              {dsaDue > 0 && <Link className="text-primary hover:underline" href="/dsa#revisions">DSA · {dsaDue}</Link>}
              {learnDue > 0 && <Link className="text-primary hover:underline" href="/learn#revisions">Learn · {learnDue}</Link>}
            </div>
          )}
          <ul className="divide-y">
            {rows.map((row) => {
              const { key, icon: Icon, title, detail, complete, content, href, left, started } = row;
              const total = plans[key];
              const progress = Math.min(1, total.done / total.total);
              const percent = progress > 0 && progress < 0.01 ? "<1" : progress < 1 ? Math.min(99, Math.round(progress * 100)) : 100;
              const expanded = open === key;
              const action = complete || (started && !left) ? "Review" : started ? "Continue" : "Start";
              return (
                <li key={key} className="study-item">
                  <div className="study-row">
                    <Link href={href} className="flex min-w-0 items-center gap-3 rounded-md hover:text-primary">
                      <span className={cn("grid size-9 shrink-0 place-items-center rounded-[10px] bg-secondary", complete && "text-success")}>
                        {complete ? <CircleCheck className="check-in size-[18px]" aria-label="Done today" /> : <Icon className="size-[18px]" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium">{title}</span>
                        <span className="mt-1 block text-xs leading-relaxed [overflow-wrap:anywhere] text-muted-foreground" title={detail}>{detail}</span>
                      </span>
                    </Link>
                    <div className="row-progress" title={`${total.done} of ${total.total} completed in plan`}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={complete ? "text-success" : "text-muted-foreground"}>
                          {complete ? "Done" : left ? `${left} left` : started ? "No tasks" : "Not started"}
                        </span>
                        <span className="stat-change font-mono" key={percent}>{percent}%</span>
                      </div>
                      <PaceBar value={progress} color={complete ? "var(--success)" : "var(--primary)"} className="h-1" />
                    </div>
                    <Button render={<Link href={href} />} nativeButton={false} size="sm" variant={row === priority ? "default" : "outline"}
                      className="row-action w-full" aria-label={action + " " + title}>{action}</Button>
                    {content && <Button variant="ghost" size="icon-sm" aria-expanded={expanded} aria-controls={key + "-tasks"}
                      aria-label={`Quick actions for ${title}`} onClick={() => setOpen(expanded ? "" : key)}>
                      <ChevronDown className={cn("text-muted-foreground transition-transform duration-200", expanded && "rotate-180")} />
                    </Button>}
                  </div>
                  {content && <div id={key + "-tasks"} inert={!expanded} className={cn("grid transition-[grid-template-rows] duration-200", expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <div className="overflow-hidden">
                      <div className="flex flex-col items-start gap-3 px-4 pb-5 sm:px-6">
                        {content}
                        <Link href={href} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">Open {title}<ArrowUpRight className="size-4" /></Link>
                      </div>
                    </div>
                  </div>}
                </li>
              );
            })}
          </ul>
          {sample && <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground sm:px-6">
            Previewing sample data
            <button className="font-medium text-primary hover:underline" onClick={startFresh}>Start with my own numbers</button>
          </div>}
        </Card>
        <div className="grid min-w-0 gap-4 sm:gap-6">
          <Week now={now} />
          <NoteCard key={dayKey(now)} now={now} />
        </div>
      </div>
    </>
  );
}

function Week({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const done = overall(data, now).done;
  const monday = addDays(now, -((now.getDay() + 6) % 7));
  return (
    <Card className="gap-4 [--card-spacing:--spacing(5)]">
      <CardContent>
        <h2 className="text-base font-semibold">Weekly activity</h2>
        <div className="my-5 flex justify-between gap-1">
          {Array.from({ length: 7 }, (_, i) => {
            const date = addDays(monday, i);
            const today = dayKey(date) === dayKey(now);
            const logged = activity(data.log[dayKey(date)]);
            return <div key={i} className="flex flex-col items-center gap-2" aria-current={today ? "date" : undefined} title={`${longDate(date)} · ${logged} logged`}>
              <span className="text-[11px] text-muted-foreground">{"MTWTFSS"[i]}</span>
              <span className={cn("grid size-7 place-items-center rounded-full text-xs font-medium", logged ? "active-day bg-success/15 text-success" : date > now ? "border border-dashed text-muted-foreground" : "bg-muted text-muted-foreground", today && "ring-1 ring-primary ring-offset-2 ring-offset-card")}>
                {logged ? <Check aria-label="Activity logged" className="check-in size-3.5" /> : date.getDate()}
              </span>
            </div>;
          })}
        </div>
        <Link href="/progress" className="group block border-t pt-4">
          <span className="mb-3 flex items-center justify-between text-[13px] font-medium group-hover:text-primary">
            Overall progress <span className="inline-flex items-center gap-1 font-mono">{Math.round(done)}% <ArrowUpRight className="size-3.5" /></span>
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
  const status = useSync((s) => s.status);
  const sample = usePrep((s) => s.data.sample);
  const [edited, setEdited] = useState(false);
  const [failed, setFailed] = useState(false);
  const message = failed ? "Save failed" : sample ? "Saved locally" : status === "saving" ? "Syncing…" : status === "synced" ? "Synced" : "Saved locally";
  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardContent className="grid gap-4">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="today-note" className="flex items-center gap-2 text-base font-semibold">
            <NotebookPen className="size-4 text-muted-foreground" /> Daily notes
          </label>
          <span role="status" className={cn("text-xs text-muted-foreground", failed && "text-destructive")}>
            {note || edited ? message : ""}
          </span>
        </div>
        <Textarea id="today-note" className="min-h-40 resize-y focus-visible:border-primary border-border bg-background/50 p-3 leading-relaxed shadow-none"
          placeholder="What do you want to remember for tomorrow?" value={note} onChange={(event) => {
            setEdited(true);
            try {
              setNote(event.target.value);
              setFailed(false);
            } catch {
              setFailed(true);
            }
          }} />
      </CardContent>
    </Card>
  );
}
