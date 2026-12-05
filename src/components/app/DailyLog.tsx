"use client";

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { addDays, dayKey, daysBetween, deadline, parseKey, shortDate } from "@/lib/dates";
import { activity } from "@/lib/pace";
import { items, PILLAR_COLOR } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";

type Field = { group: "today" | "leftOff"; key: string; label: string; wide?: boolean; placeholder: string };

const FIELDS: Field[] = [
  { group: "today", key: "free", label: "Free time", placeholder: "5 PM–11 PM" },
  { group: "today", key: "breaks", label: "Breaks", placeholder: "Dinner 8–9 PM" },
  { group: "today", key: "special", label: "Anything special today", wide: true, placeholder: "CodeChef contest, college test, nothing" },
  { group: "leftOff", key: "problem", label: "Last problem", placeholder: "LC 238" },
  { group: "leftOff", key: "topic", label: "Last topic", placeholder: "DBMS: 3NF" },
];

const NAME = { coding: "Coding", apt: "Aptitude", cs: "CS", proj: "Project" } as const;

export function DailyLog({ now }: { now: Date }) {
  return (
    <section id="log" className="grid gap-4 xl:grid-cols-5">
      <TodayCard now={now} />
      <ActivityCard now={now} />
    </section>
  );
}

function TodayCard({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const { setField, setNote } = usePrep.getState();

  return (
    <Card className="xl:col-span-2">
      <CardHeader>
        <CardTitle>Today</CardTitle>
        <CardDescription>Used to fill in your daily schedule prompt.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <div key={f.key} className={cn("grid gap-1.5", f.wide && "sm:col-span-2")}>
            <Label htmlFor={`f-${f.key}`}>{f.label}</Label>
            <Input
              id={`f-${f.key}`}
              placeholder={f.placeholder}
              value={(data[f.group] as Record<string, string>)[f.key]}
              onChange={(e) => setField(f.group, f.key as never, e.target.value)}
            />
          </div>
        ))}
        <div className="grid gap-1.5 sm:col-span-2">
          <Label htmlFor="f-note">Notes for tonight</Label>
          <Textarea
            id="f-note"
            placeholder="What clicked today, what to revise tomorrow"
            value={data.log[dayKey(now)]?.note ?? ""}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function ActivityCard({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const start = parseKey(data.start);
  const total = Math.max(0, daysBetween(start, deadline()));
  const tk = dayKey(now);
  const recent = Object.keys(data.log)
    .filter((k) => activity(data.log[k]) > 0 || data.log[k].note)
    .sort()
    .reverse()
    .slice(0, 8);

  return (
    <Card className="xl:col-span-3">
      <CardHeader>
        <CardTitle>Activity</CardTitle>
        <CardDescription>One square per day from {shortDate(start)} to 1 June.</CardDescription>
        <CardAction className="flex items-center gap-1 text-[11px] text-muted-foreground">
          Less
          {[0, 1, 2, 3].map((l) => (
            <i key={l} className={cn("size-2.5 rounded-[2px]", LEVEL[l])} />
          ))}
          More
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-flow-col grid-rows-7 gap-[3px] overflow-x-auto pb-1 [grid-auto-columns:11px]">
          {Array.from({ length: total + 1 }, (_, i) => {
            const d = addDays(start, i);
            const k = dayKey(d);
            const n = activity(data.log[k]);
            return (
              <Tooltip key={k}>
                <TooltipTrigger
                  render={
                    <i
                      className={cn(
                        "h-[11px] rounded-[2px]",
                        LEVEL[n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3],
                        k === tk && "ring-1 ring-foreground ring-offset-1 ring-offset-card",
                        k > tk && "opacity-50",
                      )}
                    />
                  }
                />
                <TooltipContent>
                  {shortDate(d)}: {n} {n === 1 ? "item" : "items"}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        <div>
          <h3 className="eyebrow mb-1 text-muted-foreground uppercase">Recent days</h3>
          <ul className="divide-y text-sm">
            {recent.length ? (
              recent.map((k) => {
                const e = data.log[k];
                return (
                  <li key={k} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
                    <time className="w-14 text-muted-foreground tabular-nums">{shortDate(parseKey(k))}</time>
                    {items(e).map(([p, n]) => (
                      <span key={p} className="flex items-center gap-1.5">
                        <span className="size-2.5 border border-ink" style={{ background: PILLAR_COLOR[p] }} />
                        {n} {NAME[p]}
                      </span>
                    ))}
                    {e.note && <span className="truncate text-muted-foreground">{e.note}</span>}
                  </li>
                );
              })
            ) : (
              <li className="py-3 text-muted-foreground">Nothing logged yet. Use + on a pillar to log your first item.</li>
            )}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

const LEVEL = ["bg-muted", "bg-primary/35", "bg-primary/65", "bg-primary"];
