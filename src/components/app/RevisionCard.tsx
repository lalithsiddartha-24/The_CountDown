"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, ExternalLink, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dayKey, parseKey, shortDate } from "@/lib/dates";
import { problems } from "@/lib/dsa";
import { dayItems, TRACKS } from "@/lib/learn";
import { previousDsa } from "@/lib/previousDsa";
import { nextReview, reviewQueue, type ReviewSection } from "@/lib/revisions";
import { usePrep } from "@/store/usePrep";

type Resource = { title: string; context: string; url?: string };
const resources: Record<ReviewSection, Map<string, Resource>> = {
  dsa: new Map<string, Resource>([
    ...problems.map(
      (p) => [p.key, { title: p.title, context: `${p.concept} · ${p.linkLabel}`, url: p.url }] as const,
    ),
    ...previousDsa.map(
      ([id, title, slug]) =>
        [
          `lc-${id}`,
          { title, context: `Previous sprint · LC ${id}`, url: `https://leetcode.com/problems/${slug}/` },
        ] as const,
    ),
  ]),
  learn: new Map(
    Object.values(TRACKS).flatMap((track) =>
      track.days.flatMap(dayItems).map(
        (t) =>
          [
            t.key,
            {
              title: t.text,
              context: `${track.name} · ${t.label} · ${t.topic}`,
              url: t.url,
            },
          ] as const,
      ),
    ),
  ),
};

export function RevisionCard({ section, now }: { section: ReviewSection; now: Date }) {
  const progress = usePrep((s) => s.data[section]);
  const review = usePrep((s) => s.review);
  const { due, upcoming, reviewed } = reviewQueue(progress, now);
  const today = dayKey(now);
  const date = (key: string) => shortDate(parseKey(key));
  const tabs = [
    { name: "Due", items: due },
    { name: "Upcoming", items: upcoming },
    { name: "Reviewed today", items: reviewed.map((key) => ({ key, ...nextReview(progress, key)! })) },
  ];
  const [active, setActive] = useState(0);
  const [page, setPage] = useState(0);
  const items = tabs[active].items;
  const pages = Math.ceil(items.length / 4);
  const current = Math.min(page, Math.max(0, pages - 1));
  const empty = ["You're caught up.", "No upcoming reviews.", "No reviews completed today."];
  return (
    <Card id="revisions" className="scroll-mt-16">
      <CardContent>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="display text-lg">Revision</h2>
          <span className="text-xs text-muted-foreground">Review intervals · 3 days → 10 days → repeat</span>
        </div>
        <div
          role="group"
          aria-label="Revision lists"
          className="mt-2 flex items-stretch gap-3 border-b sm:gap-6"
        >
          {tabs.map(({ name, items }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={active === i}
              onClick={() => {
                setActive(i);
                setPage(0);
              }}
              className="flex min-h-11 flex-wrap items-center justify-center gap-x-1.5 border-b-2 border-transparent py-2 text-xs font-medium text-muted-foreground hover:text-foreground aria-pressed:border-primary aria-pressed:text-primary sm:text-sm"
            >
              {name} <span className="font-mono text-xs">{items.length}</span>
            </button>
          ))}
        </div>
        {!items.length && (
          <p className="pt-4 text-sm text-muted-foreground">
            {empty[active]}{" "}
            {active === 0 && upcoming.length > 0 && "Next review on " + date(upcoming[0].due) + "."}
          </p>
        )}
        <ul className="divide-y">
          {items.slice(current * 4, current * 4 + 4).map(({ key, round, due: when }) => {
            const resource = resources[section].get(key);
            const title = resource?.title ?? key;
            const overdue = when < today;
            const undo = active === 2;
            return (
              <li
                key={key}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 last:pb-1 md:grid-cols-[minmax(0,1fr)_9rem_8rem]"
              >
                <div className="min-w-0 break-words">
                  {resource?.url ? (
                    <a
                      className="font-medium hover:text-primary"
                      href={resource.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {title} <ExternalLink className="inline size-3 opacity-60" />
                    </a>
                  ) : (
                    <p className="font-medium">{title}</p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">{resource?.context}</p>
                </div>
                <div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground max-md:col-start-1 md:flex-col md:gap-1">
                  <span
                    className={
                      overdue ? "text-amber-400" : when === today ? "text-primary" : "text-foreground"
                    }
                  >
                    {overdue
                      ? "Overdue · " + date(when)
                      : when === today
                        ? "Due today"
                        : (undo ? "Next · " : "Due · ") + date(when)}
                  </span>
                  <span>Review {round}</span>
                </div>
                {active !== 1 && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-9 justify-self-end max-md:col-start-2 max-md:row-span-2 max-md:row-start-1 max-sm:size-10 max-sm:p-0 hover:text-success"
                    onClick={() => review(section, key, undo)}
                    aria-label={`${undo ? "Undo review" : "Mark reviewed"} · ${title}`}
                  >
                    {undo ? <RotateCcw /> : <Check />}
                    <span className="max-sm:sr-only">{undo ? "Undo" : "Reviewed"}</span>
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
        {pages > 1 && (
          <div className="mt-3 flex items-center justify-between border-t pt-3">
            <span className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
              {current * 4 + 1}–{Math.min(current * 4 + 4, items.length)} of {items.length}
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="Previous reviews"
                disabled={current === 0}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft />
              </Button>
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="Next reviews"
                disabled={current === pages - 1}
                onClick={() => setPage(current + 1)}
              >
                <ChevronRight />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
