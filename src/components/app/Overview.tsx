"use client";

import { ArrowRight, CalendarClock, Flame, Gauge, ListChecks, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import { Area, AreaChart, CartesianGrid, Line, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { addDays, dayKey, daysBetween, deadline, parseKey, shortDate } from "@/lib/dates";
import { activity, nextMilestone, pillars, round1, streak } from "@/lib/pace";
import { history, overall, PILLAR_COLOR, thisWeek } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { PaceBar } from "./PaceBar";

export function Overview({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const start = parseKey(data.start);
  const span = Math.max(1, daysBetween(start, deadline()));
  const left = Math.max(0, daysBetween(now, deadline()));
  const o = overall(data, now);
  const gap = o.done - o.pace;
  const week = thisWeek(data, now);
  const s = streak(data.log, now, dayKey);
  const logged = Object.keys(data.log).filter((k) => activity(data.log[k]) > 0).length;

  return (
    <section id="overview" className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={<CalendarClock />} label="Days left" value={String(left)} hint={`${Math.floor(left / 7)} weeks to 1 June 2027`}>
          <PaceBar value={1 - left / span} color="var(--foreground)" />
          <p className="mt-2 text-xs text-muted-foreground">{Math.round((1 - left / span) * 100)}% of the season used</p>
        </Kpi>
        <Kpi
          icon={<Gauge />}
          label="Overall completion"
          value={`${round1(o.done)}%`}
          badge={<Trend value={gap} unit=" pts" />}
          hint={`Pace says ${round1(o.pace)}% by today`}
        >
          <PaceBar value={o.done / 100} pace={o.pace / 100} color="var(--brand)" />
        </Kpi>
        <Kpi
          icon={<ListChecks />}
          label="Last 7 days"
          value={`${week.done} items`}
          badge={<Trend value={week.done - week.need} unit="" />}
          hint={`You need about ${round1(week.need)} a week to finish on time`}
        />
        <Kpi
          icon={<Flame />}
          label="Streak"
          value={`${s} ${s === 1 ? "day" : "days"}`}
          hint={`${logged} days logged since ${shortDate(start)}`}
        >
          <WeekDots now={now} />
        </Kpi>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <ProgressChart now={now} />
        <FocusCard now={now} />
      </div>
    </section>
  );
}

function Kpi({
  icon,
  label,
  value,
  hint,
  badge,
  children,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
  badge?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Card size="sm" className="gap-2">
      <CardHeader>
        <CardDescription className="eyebrow flex items-center gap-2 uppercase [&_svg]:size-3.5">
          {icon}
          {label}
        </CardDescription>
        {badge && <CardAction>{badge}</CardAction>}
      </CardHeader>
      <CardContent>
        <div className="display text-5xl tabular-nums">{value}</div>
        <p className="mt-1 mb-3 text-xs text-muted-foreground">{hint}</p>
        {children}
      </CardContent>
    </Card>
  );
}

function Trend({ value, unit }: { value: number; unit: string }) {
  const up = value >= 0;
  return (
    <Badge variant="outline" className={cn("gap-1 tabular-nums", up ? "text-success" : "text-destructive")}>
      {up ? <TrendingUp /> : <TrendingDown />}
      {up ? "+" : "−"}
      {round1(Math.abs(value))}
      {unit}
    </Badge>
  );
}

function WeekDots({ now }: { now: Date }) {
  const log = usePrep((s) => s.data.log);
  return (
    <div className="flex justify-between gap-1">
      {Array.from({ length: 7 }, (_, i) => addDays(now, i - 6)).map((d) => {
        const on = activity(log[dayKey(d)]) > 0;
        return (
          <div key={dayKey(d)} className="flex flex-1 flex-col items-center gap-1">
            <span className={cn("h-2.5 w-full border-2 border-ink", on ? "bg-primary" : "bg-card")} />
            <span className="text-[10px] text-muted-foreground">{d.toLocaleDateString("en-IN", { weekday: "narrow" })}</span>
          </div>
        );
      })}
    </div>
  );
}

const chartConfig = {
  actual: { label: "Your progress", color: "var(--brand)" },
  pace: { label: "Pace", color: "var(--muted-foreground)" },
} satisfies ChartConfig;

function ProgressChart({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const rows = history(data, now);
  const last = rows.at(-1);

  return (
    <Card className="xl:col-span-2">
      <CardHeader>
        <CardTitle>Progress vs. pace</CardTitle>
        <CardDescription>Overall completion since {shortDate(parseKey(data.start))}, against a steady pace to 1 June.</CardDescription>
        {last && (
          <CardAction className="text-right">
            <div className="display text-4xl text-brand-text tabular-nums">{last.actual}%</div>
            <div className="eyebrow text-muted-foreground">TODAY</div>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-[240px] w-full">
          <AreaChart data={rows} margin={{ left: 0, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="fillActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-actual)" stopOpacity={0.25} />
                <stop offset="100%" stopColor="var(--color-actual)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={40}
              tickFormatter={(k: string) => shortDate(parseKey(k))}
            />
            <YAxis tickLine={false} axisLine={false} width={36} tickFormatter={(v: number) => `${v}%`} />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, p) => shortDate(parseKey(String(p?.[0]?.payload?.date ?? "")))}
                  formatter={(v, name) => (
                    <span className="flex w-full justify-between gap-4">
                      <span className="text-muted-foreground">{chartConfig[name as keyof typeof chartConfig]?.label}</span>
                      <span className="font-mono tabular-nums">{String(v)}%</span>
                    </span>
                  )}
                />
              }
            />
            <Area dataKey="actual" type="monotone" stroke="var(--color-actual)" strokeWidth={2} fill="url(#fillActual)" />
            <Line dataKey="pace" type="linear" stroke="var(--color-pace)" strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

function FocusCard({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const ps = pillars(data, now);
  const sorted = [...ps].sort((a, b) => a.gap / a.total - b.gap / b.total);
  const next = nextMilestone(data);
  const wd = now.getDay();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Today&apos;s focus</CardTitle>
        <CardDescription>Pillars ranked by how far they are from pace.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        {(wd === 0 || wd === 6) && (
          <div className="flex items-start gap-2 brut-sm bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
            <Sparkles className="mt-0.5 size-4 flex-none" />
            {wd === 0 ? "Sunday: run the 30-minute mock round today." : "Tomorrow is Sunday: mock round day."}
          </div>
        )}
        <ul className="divide-y">
          {sorted.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="flex items-center gap-2">
                <span className="size-2.5 border border-ink" style={{ background: PILLAR_COLOR[p.id] }} />
                {p.name}
              </span>
              <span className={cn("tabular-nums", p.behind ? "text-destructive" : "text-muted-foreground")}>
                {p.gap >= 0 ? `${round1(p.gap)} ahead` : `${round1(-p.gap)} behind`}
              </span>
            </li>
          ))}
        </ul>
        {next && (
          <p className="text-sm text-muted-foreground">
            Next project step: <span className="text-foreground">{next.name}</span>, {next.title}.
          </p>
        )}
        <Button variant="outline" className="mt-auto w-full" render={<a href="#prompts" />} nativeButton={false}>
          Get today&apos;s schedule prompt <ArrowRight />
        </Button>
      </CardContent>
    </Card>
  );
}
