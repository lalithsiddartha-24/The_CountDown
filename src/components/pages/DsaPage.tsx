"use client";

import { DsaBrowser } from "../app/DsaBrowser";
import { ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { addDays, dayKey, daysBetween, deadline, parseKey } from "@/lib/dates";
import { dsaPlan, modules, sheetUrl } from "@/lib/dsa";
import { usePrep } from "@/store/usePrep";
import { PaceBar } from "../app/PaceBar";
import { ProblemRow } from "../app/DsaSprint";
import { RevisionCard } from "../app/RevisionCard";
import { PageTitle, useNow } from "../shell/AppShell";

function PaceSelect({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <select
      className="h-10 rounded-lg border bg-card px-2 text-sm font-medium"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    >
      {Array.from({ length: 20 }, (_, i) => (
        <option key={i} value={i + 1}>
          {i + 1} / day
        </option>
      ))}
    </select>
  );
}

export function DsaPage() {
  const now = useNow();
  const dsa = usePrep((s) => s.data.dsa);
  const setPace = usePrep((s) => s.setDsaPace);
  const { pace, today, solvedToday, total, done, endDate, days, remaining, pending, scheduledDay } = dsaPlan(
    dsa,
    now,
  );
  const { daily, change } = pace;
  const delta = daysBetween(endDate, deadline());
  const dates = new Map(pending.map((item, index) => [item.key, scheduledDay(index)]));
  const old = Object.keys(dsa.done).length - done;

  return (
    <>
      <PageTitle
        title="Striver’s A2Z"
        description={`${modules.length} modules · ${total} practice problems`}
        action={
          <a
            className="flex items-center gap-2 text-sm text-primary hover:underline"
            href={sheetUrl}
            target="_blank"
            rel="noreferrer"
          >
            Open LeetCode <ExternalLink className="size-4" />
          </a>
        }
      />
      <DsaBrowser now={now} dates={dates} next={pending[0]} old={old} />
      <Card>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap justify-between gap-4">
            <div>
              <p className="text-muted-foreground">{remaining ? "Projected finish" : "Completed"}</p>
              <p aria-live="polite" className="mt-1 text-2xl font-semibold tracking-tight">
                {endDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </p>
              {!!remaining && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {days} calendar days ·{" "}
                  {delta === 0
                    ? "On placement day"
                    : `${Math.abs(delta)} days ${delta > 0 ? "before" : "after"} placements`}
                </p>
              )}
            </div>
            <div className="w-full space-y-2 sm:w-56">
              <div className="flex justify-between">
                <span>
                  {done} / {total} solved
                </span>
                <span>{Math.round((done / total) * 100)}%</span>
              </div>
              <PaceBar value={done / total} color="var(--primary)" />
              <p className="text-xs text-muted-foreground">{remaining} remaining</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t pt-4">
            <span>Daily pace</span>
            <PaceSelect value={daily} label="Daily pace" onChange={(n) => setPace({ ...pace, daily: n })} />
            {change ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted-foreground">From</span>
                <Input
                  className="h-10 w-40"
                  type="date"
                  aria-label="Change pace from"
                  min={dayKey(addDays(now, 1))}
                  value={change.from}
                  onChange={(e) => {
                    if (e.target.value && e.target.validity.valid)
                      setPace({ daily, change: { ...change, from: e.target.value } });
                  }}
                />
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground sm:hidden">New pace</span>
                  <PaceSelect
                    label="New daily pace"
                    value={change.daily}
                    onChange={(n) => setPace({ daily, change: { ...change, daily: n } })}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove pace change"
                    onClick={() => setPace({ daily })}
                  >
                    <X />
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="outline"
                onClick={() =>
                  setPace({ daily, change: { from: dayKey(addDays(now, 10)), daily: Math.min(20, daily + 1) } })
                }
              >
                Schedule pace change
              </Button>
            )}
          </div>
          {change && (
            <p className="text-xs text-muted-foreground">
              {daysBetween(now, parseKey(change.from)) >= days
                ? "The scheduled change is after your projected finish."
                : `${daily} per day for ${daysBetween(now, parseKey(change.from))} days including today, then ${change.daily} per day.`}
            </p>
          )}
        </CardContent>
      </Card>
      <RevisionCard section="dsa" now={now} />
      <Card>
        <CardContent>
          <div className="flex flex-wrap justify-between gap-2">
            <h2 className="display text-lg">Today</h2>
            <span className="text-sm text-muted-foreground">
              {solvedToday} solved · Goal {daily}
            </span>
          </div>
          <p className="mb-2 text-sm text-muted-foreground">
            {remaining === 0
              ? "All practice problems complete"
              : solvedToday >= daily
                ? "Daily goal met. You can work ahead in the roadmap."
                : [...new Set(today.filter((x) => !dsa.done[x.key]).map((x) => x.pattern || x.concept))].join(
                    " · ",
                  )}
          </p>
          <ul className="divide-y">
            {today.map((item) => (
              <ProblemRow key={item.key} item={item} />
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
