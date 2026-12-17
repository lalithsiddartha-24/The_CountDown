"use client";

import { ArrowRight, Check, Minus, Play, Plus, Undo2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { aptitudeStatus, completed, sessions } from "@/lib/aptitude/plan";
import { daysBetween, dayKey, deadline, longDate } from "@/lib/dates";
import { perDayOn, sprintToday } from "@/lib/dsa";
import { nextMilestone, pillars, round1, streak } from "@/lib/pace";
import { overall, PILLAR_COLOR } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { ProblemRow } from "../app/DsaSprint";
import { dayLabel } from "@/lib/learn";
import { TaskRow, useLearnToday } from "../app/LearnPlan";
import { PageTitle, useNow } from "../shell/AppShell";

/** Home: just what to do today, as one checklist. */
export function TodayPage() {
  const now = useNow();
  const left = Math.max(0, daysBetween(now, deadline()));
  const h = new Date().getHours();
  const greeting = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <PageTitle
        eyebrow={longDate(now)}
        title={
          <>
            {greeting}. <span className="text-brand-text">{left} days to go.</span>
          </>
        }
        action={<UndoButton />}
      />
      <SampleNotice />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Checklist now={now} />
        <div className="flex flex-col gap-6">
          <PaceCard now={now} />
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
  const log = data.log[dayKey(now)];
  const next = nextMilestone(data);
  const dsaLeft = today.filter((x) => !data.dsa.done[x.key]).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Today&apos;s checklist</CardTitle>
        <CardDescription>Five things. Tick them off as you go.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col divide-y">
        <Block
          color={PILLAR_COLOR.coding}
          title="DSA"
          meta={
            st.started && today.length
              ? `Day ${st.day} · ${today[0].concept} · ${dsaLeft ? `${dsaLeft} left` : "done"}`
              : st.started
                ? "Revision day"
                : "Sprint not started"
          }
        >
          {!st.started ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                60 problems in 30 days. Day 1 is {perDayOn(st.sprint, 1)} problems.
              </p>
              <Button onClick={() => startSprint(dayKey(now))}>
                <Play /> Start the sprint
              </Button>
            </div>
          ) : today.length ? (
            <ul className="flex flex-col gap-3">
              {today.map((x) => (
                <ProblemRow key={x.key} item={x} />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No new problems. Redo one Medium from last week without notes.</p>
          )}
          {overdue.length > 0 && (
            <Link href="/dsa" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-destructive hover:underline">
              {overdue.length} overdue from earlier days <ArrowRight className="size-4" />
            </Link>
          )}
        </Block>

        <AptitudeBlock now={now} />

        <Block color={PILLAR_COLOR.cs} title="CS fundamentals" meta={log?.s ? `${log.s} done today` : `One ${data.subject} topic`}>
          <Counter
            label="CS topic"
            value={log?.s ?? 0}
            onMinus={() => bump("cs", -1)}
            onPlus={() => {
              bump("cs", 1);
              toast.success(`${data.subject} topic logged`);
            }}
          />
        </Block>

        <LearnBlock now={now} />

        <Block color={PILLAR_COLOR.proj} title="Project" meta={next ? `${next.name} · step ${next.index + 1}` : "All milestones done"}>
          {next ? (
            <button
              type="button"
              onClick={() => {
                toggleMilestone(next.name, next.index);
                toast.success("Milestone completed", { description: next.title });
              }}
              className="flex w-full items-center gap-3 text-left text-sm hover:underline"
            >
              <span className="grid size-5 flex-none place-items-center rounded-[6px] border border-ink bg-card shadow-xs" />
              <span>
                {next.title}
                <span className="block text-xs text-muted-foreground">Tick when it works end to end.</span>
              </span>
            </button>
          ) : (
            <p className="flex items-center gap-2 text-sm">
              <Check className="size-4" /> Polish and write READMEs.
            </p>
          )}
        </Block>
      </CardContent>
    </Card>
  );
}

function AptitudeBlock({ now }: { now: Date }) {
  const { aptitude, log } = usePrep((s) => s.data);
  const bump = usePrep((s) => s.bump);
  const st = aptitudeStatus(aptitude, now);
  const session = sessions[st.focus - 1];
  const remaining = session.items.filter((item) => !aptitude.done[item.key]);
  const done = st.done === st.total;
  const meta = done ? "Plan complete" : st.day < 1 ? `Starts in ${1 - st.day} days` : `Day ${session.day} · 60 min`;
  return (
    <Block color={PILLAR_COLOR.apt} title="Aptitude" meta={meta}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-44 flex-1 text-sm">
          <p className="font-medium">{done ? "Revisit saved questions" : session.title}</p>
          {!done && (
            <p className="mt-1 text-xs text-muted-foreground">
              {completed(session.items, aptitude)}/{session.items.length} done
              {remaining.length > 0 && ` · Next up: ${remaining[0].title}`}
            </p>
          )}
        </div>
        <Button variant="outline" render={<Link href="/aptitude" />} nativeButton={false}>
          {aptitude.start ? "Open roadmap" : "Explore roadmap"} <ArrowRight />
        </Button>
      </div>
      {st.overdue > 0 && <Link href={`/aptitude?day=${st.catchUp}`} className="text-sm text-destructive hover:underline">
        {st.overdue} overdue · Catch up from day {st.catchUp}
      </Link>}
      {!aptitude.start && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">Or log a topic or mock manually</span>
          <Counter
            label="aptitude"
            value={log[dayKey(now)]?.a ?? 0}
            onMinus={() => bump("apt", -1)}
            onPlus={() => bump("apt", 1)}
          />
        </div>
      )}
    </Block>
  );
}

function LearnBlock({ now }: { now: Date }) {
  const { st, left, startsIn } = useLearnToday(now);
  const d = st.today;
  return (
    <Block
      color={PILLAR_COLOR.learn}
      title="Learning"
      meta={
        d ? `${dayLabel(d)} · ${d.topic} · ${left ? `${left} left` : "done"}` : !st.started ? "Not started" : startsIn ? `Starts in ${startsIn} ${startsIn === 1 ? "day" : "days"}` : st.rest ? "Free day" : "Plan complete"
      }
    >
      {d ? (
        <ul className="flex flex-col gap-3">
          {st.todayItems.map((x) => (
            <TaskRow key={x.key} item={x} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {!st.started
              ? `${st.track.name}: ${st.track.path}. Pick a start date.`
              : startsIn
                ? `First up: ${st.track.days[0].topic}. You can start early on the Learn page.`
                : st.rest
                  ? "No new tasks today. Rest, or catch up."
                  : "Plan finished. Revisit anything that didn't click."}
          </p>
          <Button variant="outline" render={<Link href="/learn" />} nativeButton={false}>
            Open plan <ArrowRight />
          </Button>
        </div>
      )}
      {st.overdue.length > 0 && (
        <Link href="/learn" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-destructive hover:underline">
          {st.overdue.length} learning {st.overdue.length === 1 ? "task" : "tasks"} to catch up <ArrowRight className="size-4" />
        </Link>
      )}
    </Block>
  );
}

function Block({ color, title, meta, children }: { color: string; title: string; meta: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <span className="size-2.5 rounded-full" style={{ background: color }} />
          {title}
        </h2>
        <span className="eyebrow truncate text-muted-foreground">{meta}</span>
      </div>
      {children}
    </section>
  );
}

function Counter({ label, value, onMinus, onPlus }: { label: string; value: number; onMinus: () => void; onPlus: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" size="icon" aria-label={`Remove one ${label}`} onClick={onMinus} disabled={value === 0}>
        <Minus />
      </Button>
      <span className="display w-8 text-center text-2xl">{value}</span>
      <Button size="icon" aria-label={`Log one ${label}`} onClick={onPlus}>
        <Plus />
      </Button>
      <span className="text-sm text-muted-foreground">today</span>
    </div>
  );
}

function PaceCard({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const s = streak(data.log, now, dayKey);
  const o = overall(data, now);
  const ps = pillars(data, now);

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="eyebrow text-muted-foreground">Streak</div>
            <div className="display text-4xl">{s}d</div>
          </div>
          <div>
            <div className="eyebrow text-muted-foreground">Overall</div>
            <div className="display text-4xl">{round1(o.done)}%</div>
          </div>
        </div>
        <ul className="flex flex-col gap-1.5 text-sm">
          {ps.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: PILLAR_COLOR[p.id] }} />
                {p.name}
              </span>
              <span className={cn("", p.behind ? "text-destructive" : "text-muted-foreground")}>
                {p.behind ? `${round1(-p.gap)} behind` : "on pace"}
              </span>
            </li>
          ))}
        </ul>
        <Link href="/progress" className="inline-flex items-center gap-1 text-sm font-medium hover:underline">
          See progress <ArrowRight className="size-4" />
        </Link>
      </CardContent>
    </Card>
  );
}

function NoteCard({ now }: { now: Date }) {
  const note = usePrep((s) => s.data.log[dayKey(now)]?.note ?? "");
  const setNote = usePrep((s) => s.setNote);
  return (
    <Card size="sm">
      <CardContent className="grid gap-2">
        <label htmlFor="today-note" className="eyebrow text-muted-foreground">
          Note for tonight
        </label>
        <Textarea
          id="today-note"
          className="min-h-24"
          placeholder="What clicked, what to revise tomorrow"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </CardContent>
    </Card>
  );
}

function UndoButton() {
  const canUndo = usePrep((s) => s.history.length > 0);
  const undo = usePrep((s) => s.undo);
  return (
    <Button variant="outline" onClick={undo} disabled={!canUndo}>
      <Undo2 /> Undo
    </Button>
  );
}

function SampleNotice() {
  const sample = usePrep((s) => s.data.sample);
  const startFresh = usePrep((s) => s.startFresh);
  if (!sample) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-card px-4 py-3 text-sm shadow-(--shadow-soft)">
      <span>
        <span className="font-medium">You&apos;re looking at sample data.</span>{" "}
        <span className="text-muted-foreground">Start fresh when you&apos;re ready to track your own.</span>
      </span>
      <Button onClick={startFresh}>Start with my own numbers</Button>
    </div>
  );
}

