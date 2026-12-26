"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { addDays, shortDate } from "@/lib/dates";
import { modules, roadmap, type PlanItem } from "@/lib/dsa";
import { usePrep } from "@/store/usePrep";
import { ProblemRow } from "./DsaSprint";

const pageSize = 8;
const storageKey = "a2z-browser";
const initial = { direct: false, open: false, query: "", topic: "", pattern: "", status: "all", page: 0 };
const selectStyle = "h-10 min-w-0 max-w-full rounded-lg border bg-card px-2 text-sm";
const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const index = roadmap.map((item) => ({
  item,
  text: normalize([item.title, item.concept, item.pattern, item.leetcodeSlug].join(" ")),
}));

function restore() {
  try {
    if (location.hash === "#revisions") return initial;
    return { ...initial, ...JSON.parse(sessionStorage.getItem(storageKey) || "{}") } as typeof initial;
  } catch {
    return initial;
  }
}

export function DsaBrowser({
  now,
  dates,
  next,
  old,
}: {
  now: Date;
  dates: Map<string, number>;
  next?: PlanItem;
  old: number;
}) {
  const done = usePrep((s) => s.data.dsa.done);
  const [state, setState] = useState(restore);
  const { open, query, topic, pattern, status } = state;
  const input = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const change = (values: Partial<typeof initial>) =>
    setState((s) => ({ ...s, open: true, page: 0, ...values }));
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* storage disabled */
    }
  }, [state]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key !== "/" ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target instanceof HTMLElement &&
          (e.target.matches("input, textarea, select") || e.target.isContentEditable))
      )
        return;
      e.preventDefault();
      input.current?.focus();
      input.current?.select();
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);

  const selected = modules.find((m) => m.name === topic);
  const patterns = [...new Set(selected?.items.map((i) => i.pattern).filter(Boolean))];
  const number = query.trim().match(/^(?:lc|leetcode|#)\s*#?(\d+)$/i)?.[1];
  const terms = normalize(query).split(" ");
  const matches = open
    ? index.filter(
        ({ item, text }) =>
          (!state.direct || item.directMatch) &&
          (!topic || item.concept === topic) &&
          (!pattern || item.pattern === pattern) &&
          (status === "all" ||
            (item.kind === "Problem" && Boolean(done[item.key]) === (status === "solved"))) &&
          (number ? item.leetcodeId === Number(number) : terms.every((term) => text.includes(term))),
      )
    : [];
  const pages = Math.ceil(matches.length / pageSize);
  const page = Math.max(0, Math.min(state.page, pages - 1));
  const start = page * pageSize;
  const visible = matches.slice(start, start + pageSize);
  function go(page: number) {
    change({ page });
    if (top.current && top.current.getBoundingClientRect().top < 56)
      top.current.scrollIntoView({ block: "start" });
  }
  const pager = pages > 1 && (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Previous page"
        disabled={!page}
        onClick={() => go(page - 1)}
      >
        <ChevronLeft />
      </Button>
      <select
        aria-label="Results page"
        className="h-9 rounded-md bg-card px-1 text-xs"
        value={page}
        onChange={(e) => go(Number(e.target.value))}
      >
        {Array.from({ length: pages }, (_, i) => (
          <option key={i} value={i}>
            {i + 1} / {pages}
          </option>
        ))}
      </select>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Next page"
        disabled={page + 1 >= pages}
        onClick={() => go(page + 1)}
      >
        <ChevronRight />
      </Button>
    </div>
  );

  return (
    <div ref={top} className="scroll-mt-16">
      <Card size="sm">
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-[1_1_17rem]">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                ref={input}
                type="search"
                aria-label="Search roadmap"
                aria-keyshortcuts="/"
                placeholder="Problem, topic or LC #"
                className="pl-9"
                value={query}
                onChange={(e) => change({ query: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    setState(initial);
                    input.current?.blur();
                  }
                  if (e.key === "Enter" && visible.length === 1)
                    window.open(visible[0].item.url, "_blank", "noopener,noreferrer");
                }}
              />
              {!query && (
                <kbd className="pointer-events-none absolute right-3 top-2 hidden rounded border px-2 py-0.5 text-xs text-muted-foreground md:block">
                  /
                </kbd>
              )}
            </div>
            <select
              aria-label="Browse topics"
              className={selectStyle + " flex-[1_1_11rem] sm:max-w-64"}
              value={open ? topic : ""}
              onChange={(e) => change({ topic: e.target.value, pattern: "", query: "" })}
            >
              <option value="">{open ? "All topics" : "Browse topics"}</option>
              {modules.map((m, i) => {
                const tasks = m.items.filter((x) => x.kind === "Problem");
                return (
                  <option key={m.name} value={m.name}>
                    {i + 1}. {m.name} ({tasks.filter((x) => done[x.key]).length}/{tasks.length})
                  </option>
                );
              })}
            </select>
            {next && (
              <Button
                variant="secondary"
                className="h-10 grow sm:grow-0"
                onClick={() => change({ query: "", topic: state.direct ? "" : next.concept, pattern: "", status: "pending" })}
              >
                Next unsolved <ArrowRight />
              </Button>
            )}
            <Button
              variant="outline"
              className="h-10 grow sm:grow-0"
              aria-expanded={open}
              onClick={() => (open ? setState(initial) : change({}))}
            >
              {open ? (
                <>
                  <X /> Close
                </>
              ) : (
                "View all"
              )}
            </Button>
          </div>
          {open && (
            <>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-lg border p-0.5" role="group" aria-label="Filter by status">
                    {["all", "pending", "solved"].map((value) => (
                      <button
                        type="button"
                        key={value}
                        aria-pressed={value === status}
                        onClick={() => change({ status: value })}
                        className="rounded-md px-3 py-2 text-xs font-medium capitalize text-muted-foreground hover:text-foreground aria-pressed:bg-primary/10 aria-pressed:text-primary"
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                  <label className="flex min-h-9 cursor-pointer items-center gap-2 px-1 text-xs">
                    <input type="checkbox" checked={state.direct} className="size-4 accent-primary"
                      onChange={e => change({direct:e.target.checked})} />
                    Direct matches only
                  </label>
                  {patterns.length > 1 && (
                    <select
                      aria-label="Subtopic"
                      className={selectStyle + " w-full sm:w-56"}
                      value={pattern}
                      onChange={(e) => change({ pattern: e.target.value })}
                    >
                      <option value="">All subtopics</option>
                      {patterns.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 max-sm:w-full">
                  <span className="text-xs text-muted-foreground" aria-live="polite">
                    {matches.length
                      ? `${start + 1}–${start + visible.length} of ${matches.length}`
                      : "No matches"}
                  </span>
                  {pager}
                </div>
              </div>
              <ul className="mt-3 divide-y border-y">
                {visible.map(({ item }, i) => {
                  const offset = dates.get(item.key);
                  const prev = visible[i - 1]?.item;
                  return (
                    <ProblemRow
                      key={item.key + item.concept + item.pattern}
                      item={item}
                      context={
                        item.concept !== prev?.concept || item.pattern !== prev?.pattern
                          ? [item.concept, item.pattern].filter(Boolean).join(" · ")
                          : undefined
                      }
                      date={
                        offset === undefined
                          ? undefined
                          : offset === 0
                            ? "Today"
                            : shortDate(addDays(now, offset))
                      }
                    />
                  );
                })}
              </ul>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    change({ ...initial, open: true });
                    top.current?.scrollIntoView({ block: "nearest" });
                  }}
                >
                  Reset filters
                </Button>
                {pager}
              </div>
              {old > 0 && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {old} previous solves outside this sheet remain in your history.
                </p>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
