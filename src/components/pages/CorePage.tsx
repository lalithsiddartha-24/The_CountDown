"use client";

import { Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Database, Cpu, Network, PanelsTopLeft, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { coreStatus, courses, lessons } from "@/lib/core";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { PaceBar } from "../app/PaceBar";
import { PageTitle } from "../shell/AppShell";

const icons = [Database, Cpu, PanelsTopLeft, Network];

export function CorePage() {
  const core = usePrep((s) => s.data.core);
  const sample = usePrep((s) => s.data.sample);
  const earlier = usePrep((s) => s.data.counts.cs);
  const toggle = usePrep((s) => s.toggleTheory);
  const status = coreStatus(core);
  const [selected, setSelected] = useState<string | null>(null);
  const current = lessons.find((l) => l.id === selected) ?? status.next ?? lessons.at(-1)!;
  const course = courses.find((c) => c.subject === current.subject)!;
  const index = lessons.indexOf(current);
  const done = Boolean(core.done[current.id]);
  const allDone = status.completed === lessons.length;

  function show(id: string | null) {
    setSelected(id);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function mark() {
    toggle(current.id);
    // Return to the first unfinished prerequisite even when previewing later courses.
    if (!done) show(null);
    else setSelected(current.id);
  }

  return (
    <>
      <PageTitle title="Core CS" description={`${status.completed} of ${lessons.length} interview lessons complete`}
        action={!allDone && current !== status.next && <Button variant="outline" onClick={() => show(null)}>Resume {status.subject}</Button>} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {courses.map((c, i) => {
          const Icon = icons[i];
          const count = c.lessons.filter((l) => core.done[l.id]).length;
          const active = c === course;
          return (
            <button key={c.subject} aria-pressed={active}
              onClick={() => show((c.lessons.find((l) => !core.done[l.id]) ?? c.lessons[0]).id)}
              className={cn("course-tile rounded-2xl border bg-card p-3.5 text-left transition-colors sm:p-4",
                active ? "border-primary/35 bg-accent text-foreground" : "hover:border-primary/40")}>
              <span className="flex items-center justify-between text-xs text-muted-foreground">
                <Icon className={cn("size-4", active && "text-primary")} /> {count}/{c.lessons.length}
              </span>
              <span className="my-2.5 block text-sm font-semibold">{i + 1}. {c.subject}</span>
              <PaceBar value={count / c.lessons.length} color="var(--primary)" className="h-1" />
            </button>
          );
        })}
      </div>
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(245px,32%)]">
        <Card className="min-w-0">
          <CardContent>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">{course.name}</span>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon-sm" aria-label="Previous lesson" disabled={index === 0} onClick={() => show(lessons[index - 1].id)}><ChevronLeft /></Button>
                <span className="text-xs tabular-nums">{index + 1} / {lessons.length}</span>
                <Button variant="ghost" size="icon-sm" aria-label="Next lesson" disabled={index === lessons.length - 1} onClick={() => show(lessons[index + 1].id)}><ChevronRight /></Button>
              </div>
            </div>
            <label className="mb-5 block md:hidden">
              <select className="w-full rounded-xl border bg-card p-3" aria-label="Choose a lesson" value={current.id} onChange={(e) => show(e.target.value)}>
                {course.lessons.map((l) => <option key={l.id} value={l.id}>{core.done[l.id] && "✓ "}{l.title}</option>)}
              </select>
            </label>
            <article key={current.id} className="enter-content flex flex-col gap-5 text-[15px] leading-relaxed">
              <div>
                <span className="text-xs font-medium text-muted-foreground">{current.pattern}</span>
                <h2 className="mt-2 text-lg font-semibold leading-snug sm:text-xl">{current.question}</h2>
              </div>
              <p className="max-w-[70ch] leading-7">{current.answer}</p>
              <div className="rounded-xl border bg-surface p-4 [overflow-wrap:anywhere]">
                <h3 className="mb-1.5 text-xs font-semibold text-muted-foreground">Example</h3>
                <p>{current.example}</p>
              </div>
              <details className="group border-y py-4">
                <summary className="flex list-none items-center justify-between gap-2 font-medium">
                  <span><span className="mb-1 block text-xs text-muted-foreground">Follow-up · Try answering aloud</span>{current.followUp}</span>
                  <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="enter-content mt-3 text-muted-foreground">{current.check}</p>
              </details>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-muted-foreground" role="status">{allDone ? "All four subjects complete" : done ? "Lesson complete" : current.title}</span>
                <Button variant={done ? "outline" : "default"} onClick={mark}>
                  {done ? <><RotateCcw /> Mark incomplete</> : <><Check /> Mark learned</>}
                </Button>
              </div>
            </article>
          </CardContent>
        </Card>
        <Card className="hidden md:flex" size="sm">
          <CardContent>
            <h2 className="display mb-3 px-2 text-lg">{course.subject} syllabus</h2>
            <ol className="space-y-0.5">
              {course.lessons.map((l, i) => (
                <li key={l.id}>
                  <button className={cn("flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px]",
                    l === current ? "bg-accent font-semibold text-primary" : "hover:bg-muted")}
                    aria-current={l === current ? "step" : undefined} onClick={() => show(l.id)}>
                    {core.done[l.id] ? <CircleCheck aria-label="Complete" className="size-4 shrink-0 text-success" /> :
                      <span className="w-4 shrink-0 text-xs tabular-nums text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>}
                    {l.title}
                  </button>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
      {sample && <p className="text-xs text-muted-foreground">Using sample data. <Link className="underline" href="/">Start fresh on Today</Link> before recording personal progress.</p>}
      {!sample && earlier > 0 && <p className="text-xs text-muted-foreground">{earlier} previous manual topics are kept separately. Progress follows this syllabus from your first completed lesson.</p>}
    </>
  );
}
