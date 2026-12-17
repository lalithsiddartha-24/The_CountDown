"use client";

import { ArrowRight, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { AptitudePractice } from "@/components/app/AptitudePractice";
import { AptitudeSyllabus } from "@/components/app/AptitudeSyllabus";
import { PaceBar } from "@/components/app/PaceBar";
import { PageTitle, useNow } from "@/components/shell/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { aptitudeStatus, completed, exercises, patterns, sessions, studyDay, topics } from "@/lib/aptitude/plan";
import { addDays, dayKey, shortDate } from "@/lib/dates";
import { usePrep } from "@/store/usePrep";

const fullDate = (date: Date) => date.toLocaleDateString("en-GB", { dateStyle: "medium" });

export function AptitudePage() {
  const now = useNow();
  const params = useSearchParams();
  const state = usePrep((s) => s.data.aptitude);
  const st = aptitudeStatus(state, now);
  const mix = [...new Set(params.get("mix")?.split(",").slice(0, 10))]
    .filter((index) => /^\d+$/.test(index)).map((index) => patterns[Number(index)]).filter(Boolean);
  const mixed = mix.length === 10;
  const topic = mixed ? undefined : topics.find((t) => t.id === params.get("topic"));
  const saved = exercises.filter((item) => state.saved[item.key]);
  const bookmarks = !mixed && params.has("saved");
  const session = sessions[Number(params.get("day")) - 1] ?? sessions[st.focus - 1];
  const scheduled = !bookmarks && !topic && !mixed;
  const items = mixed ? mix : bookmarks ? saved : topic?.items ?? session.items;
  const panel = useRef<HTMLDivElement>(null);

  function navigate(params: string) {
    window.history.pushState(null, "", "/aptitude" + params);
    panel.current?.scrollIntoView({ block: "start" });
  }
  const showDay = (day: number) => navigate(`?day=${day}`);
  return (
    <>
      <PageTitle
        eyebrow="Placement preparation · 1 hour a day"
        title={<>Aptitude <span className="text-chart-2">roadmap</span></>}
        description={`${topics.length} topics · ${patterns.length} patterns · ${sessions.filter((s) => s.kind === "review").length} weekly reviews · 1 placement mock`}
      />
      <PlanSummary />
      <div ref={panel} className="grid scroll-mt-16 items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(265px,31%)] lg:scroll-mt-4 xl:gap-6">
        <div className="min-w-0 md:col-start-2 md:row-start-1">
          <AptitudeSyllabus
            current={bookmarks || mixed ? "" : topic?.id ?? session.items[0].key.split(":")[0]}
            savedCount={saved.length}
            navigate={navigate}
          />
        </div>
        <Card className="min-w-0 gap-4 [--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(6)] md:col-start-1 md:row-start-1">
          <CardContent className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button size="sm" variant="outline" onClick={() => navigate("")}>
                <CalendarDays /> {st.today ? "Today" : "Current plan"}
              </Button>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon-sm" disabled={!scheduled || session.day === 1} aria-label="Previous day" onClick={() => showDay(session.day - 1)}>
                  <ChevronLeft />
                </Button>
                <label className="relative inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1.5 text-sm font-medium focus-within:ring-2">
                  {scheduled ? `Day ${session.day} · ${shortDate(addDays(st.start, session.day - 1))}` : "Jump to day"}
                  <ChevronDown className="size-4" />
                  <select
                    className="absolute inset-0 w-full cursor-pointer opacity-0"
                    aria-label="Jump to day"
                    value={scheduled ? session.day : ""}
                    onChange={(event) => showDay(Number(event.target.value))}
                  >
                    <option disabled value="">Jump to day</option>
                    {sessions.map((s) => (
                      <option key={s.day} value={s.day}>
                        Day {s.day} · {shortDate(addDays(st.start, s.day - 1))} · {s.title}{completed(s.items, state) === s.items.length ? " ✓" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <Button variant="ghost" size="icon-sm" disabled={!scheduled || session.day === sessions.length} aria-label="Next day" onClick={() => showDay(session.day + 1)}>
                  <ChevronRight />
                </Button>
              </div>
            </div>
            <div>
              <p className="eyebrow mb-1 text-chart-2">{mixed ? "10 questions" : bookmarks ? "Revision" : topic ? "Topic practice" : session.section}</p>
              <h2 className="display text-2xl sm:text-3xl">{mixed ? "Mixed practice" : bookmarks ? "Saved questions" : topic?.name ?? session.title}</h2>
              {mixed && <p className="mt-2 text-sm text-muted-foreground">A random set from the syllabus. Completed questions also count towards their original study day.</p>}
              {scheduled && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {session.kind === "study" ? "20 min for examples · 30 min to solve · 10 min to review mistakes"
                    : session.kind === "review" ? "Revisit 8 worked examples without hints. Spend 40 min solving and 20 min checking your reasoning."
                      : "14 new questions across all sections. Allow 42 min to solve and 18 min to check. Bookmark any mistakes."}
                </p>
              )}
              {topic && !bookmarks && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {[...new Set(topic.items.map((x) => studyDay.get(x.key)!))].map((day) => (
                    <Button key={day} variant="secondary" size="xs" onClick={() => showDay(day)}>Day {day} · {shortDate(addDays(st.start, day - 1))}</Button>
                  ))}
                </div>
              )}
            </div>
            <AptitudePractice
              key={scheduled ? session.day : params.toString()}
              items={items}
              study={Boolean((topic && !bookmarks) || (scheduled && session.kind === "study"))}
              pattern={params.get("pattern")}
            />
            {scheduled && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  {completed(items, state) === items.length ? "Session complete" : "Check your own answer, then mark it done."}
                </span>
                {session.day < sessions.length && (
                  <Button size="sm" variant="outline" onClick={() => showDay(session.day + 1)}>Day {session.day + 1} <ArrowRight /></Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function PlanSummary() {
  const now = useNow();
  const { aptitude, counts, sample } = usePrep((s) => s.data);
  const start = usePrep((s) => s.startAptitude);
  const [editing, setEditing] = useState(false);
  const st = aptitudeStatus(aptitude, now);
  const complete = sessions.filter((s) => completed(s.items, aptitude) === s.items.length).length;
  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <div className="min-w-44 flex-1">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
              <span className="inline-flex items-center gap-2 font-semibold"><Clock3 className="size-4 text-chart-2" />{sessions.length} days</span>
              <span className="text-xs text-muted-foreground">{complete} complete · {st.done}/{st.total} exercises</span>
            </div>
            <PaceBar value={st.done / st.total} color="var(--chart-2)" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <span className="block font-semibold">{fullDate(st.start)} – {fullDate(st.end)}</span>
              <button className="cursor-pointer text-xs text-muted-foreground underline underline-offset-2" onClick={() => setEditing(!editing)} aria-expanded={editing}>
                Change start date
              </button>
            </div>
            {!aptitude.start && !editing && <Button onClick={() => start(dayKey(now))}>Start today <ArrowRight /></Button>}
          </div>
        </div>
        {editing && (
          <form className="flex flex-wrap items-center gap-3 border-t pt-3" onSubmit={(event) => {
            event.preventDefault();
            start(String(new FormData(event.currentTarget).get("start")));
            setEditing(false);
          }}>
            <label className="flex items-center gap-2">Day 1
              <input type="date" name="start" defaultValue={dayKey(st.start)} required min="2000-01-01" max="2099-12-31" className="rounded-lg border bg-card px-2 py-1.5 dark:scheme-dark" />
            </label>
            <Button size="sm" type="submit">Save date</Button>
            <span className="text-xs text-muted-foreground">Changing dates keeps completed work.</span>
          </form>
        )}
        {!aptitude.start && <p className="text-xs text-muted-foreground">Start today or mark your first exercise to switch from manual totals to roadmap progress. Previous logs stay in Activity.</p>}
        {aptitude.start && counts.apt > 0 && <p className="text-xs text-muted-foreground">Earlier manual total · {counts.apt} {counts.apt === 1 ? "topic or mock" : "topics or mocks"} tracked separately.</p>}
        {sample && <p className="text-xs text-muted-foreground">Using sample data. <Link className="underline" href="/">Start fresh on Today</Link> before recording personal progress.</p>}
        {st.overdue > 0 && <Link href={`/aptitude?day=${st.catchUp}`} className="text-sm text-destructive hover:underline">{st.overdue} overdue · Catch up from day {st.catchUp}</Link>}
      </CardContent>
    </Card>
  );
}
