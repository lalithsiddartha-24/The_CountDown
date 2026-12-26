"use client";

import { Check, ExternalLink, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dayKey, parseKey, shortDate } from "@/lib/dates";
import { problems } from "@/lib/dsa";
import { dayItems, TRACKS } from "@/lib/learn";
import { previousDsa } from "@/lib/previousDsa";
import { reviewQueue, type ReviewSection } from "@/lib/revisions";
import { usePrep } from "@/store/usePrep";

type Resource = { title: string; context: string; url?: string };
const resources: Record<ReviewSection, Map<string, Resource>> = {
  dsa: new Map<string, Resource>([
    ...problems.map((p) => [p.key, { title: p.title, context: p.concept, url: p.url }] as const),
    ...previousDsa.map(
      ([id, title, slug]) =>
        [
          `lc-${id}`,
          { title, context: "Previous sprint", url: `https://leetcode.com/problems/${slug}/` },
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
  const row = (key: string, status: string, action?: "review" | "undo") => {
    const resource = resources[section].get(key);
    const title = resource?.title ?? key;
    return (
      <li key={key} className="flex flex-wrap items-center gap-3 py-3">
        <div className="min-w-0 flex-[1_1_14rem] break-words">
          <div className="text-xs text-muted-foreground">{resource?.context}</div>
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
          <p className="mt-1 text-xs text-muted-foreground">{status}</p>
        </div>
        {action && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => review(section, key, action === "undo")}
            aria-label={`${action === "undo" ? "Undo review" : "Mark reviewed"} · ${title}`}
          >
            {action === "undo" ? (
              <>
                <RotateCcw /> Undo
              </>
            ) : (
              <>
                <Check /> Reviewed
              </>
            )}
          </Button>
        )}
      </li>
    );
  };
  return (
    <Card id="revisions" className="scroll-mt-16">
      <CardContent>
        <div className="flex items-center justify-between gap-2">
          <h2 className="display text-lg">Revision</h2>
          <span
            aria-live="polite"
            className={due.length ? "font-medium text-primary" : "text-muted-foreground"}
          >
            {due.length ? `${due.length} due` : "Nothing due"}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {section === "dsa" ? "Re-solve each problem" : "Revisit each task"} after 3 days, then 10 days after
          your first review.
        </p>
        {due.length > 0 && (
          <ul className="mt-2 max-h-80 divide-y overflow-y-auto border-t">
            {due.map(({ key, due, round }) =>
              row(
                key,
                `Review ${round} of 2 · ${due === today ? "Due today" : "Overdue since " + date(due)}`,
                "review",
              ),
            )}
          </ul>
        )}
        {reviewed.length > 0 && (
          <details className="mt-3 border-t pt-3">
            <summary className="cursor-pointer text-success">Reviewed today · {reviewed.length}</summary>
            <ul className="max-h-64 divide-y overflow-y-auto">
              {reviewed.map((key) =>
                row(
                  key,
                  progress.reviews?.[key].second ? "Both reviews complete" : "First review complete",
                  "undo",
                ),
              )}
            </ul>
          </details>
        )}
        {upcoming.length > 0 && (
          <details className="mt-3 border-t pt-3">
            <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
              Upcoming · {upcoming.length} · Next {date(upcoming[0].due)}
            </summary>
            <ul className="max-h-64 divide-y overflow-y-auto">
              {upcoming.map(({ key, due, round }) => row(key, `Review ${round} of 2 · Due ${date(due)}`))}
            </ul>
          </details>
        )}
      </CardContent>
    </Card>
  );
}
