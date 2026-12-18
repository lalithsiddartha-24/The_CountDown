"use client";

import { Bookmark, ChevronDown, LibraryBig, Search, Shuffle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { completed, patterns, sections, studyDay, type Exercise } from "@/lib/aptitude/plan";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";

function range(items: Exercise[]) {
  const first = studyDay.get(items[0].key);
  const last = studyDay.get(items.at(-1)!.key);
  return first === last ? `Day ${first}` : `Days ${first}–${last}`;
}

// Match word prefixes so "ratio" finds ratios without matching "iteration".
function keywords(value: string) {
  return value.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word && word !== "and");
}

function shuffledPractice() {
  const pool = patterns.map((_, i) => i);
  const sample = Array.from({ length: 10 }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return "?mix=" + sample.join(",");
}

export function AptitudeSyllabus({ current, savedCount, navigate }: {
  current: string;
  savedCount: number;
  navigate: (params: string) => void;
}) {
  const state = usePrep((s) => s.data.aptitude);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState("");
  const [mobile, setMobile] = useState(false);
  const terms = keywords(query);
  const search = terms.length > 0;
  function matchesSearch(value: string) {
    const words = keywords(value);
    return terms.every((term) => words.some((word) => word.startsWith(term)));
  }
  function select(params: string) {
    setMobile(false);
    navigate(params);
  }

  const groups = sections.map((section) => ({
    ...section,
    matches: section.topics.filter((topic) =>
      !search || matchesSearch(section.name) || matchesSearch(topic.name) || topic.items.some((item) => matchesSearch(item.title)),
    ),
  })).filter((section) => section.matches.length);

  return (
    <Card size="sm" className="min-w-0">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="display hidden text-xl md:block">Syllabus</h2>
          <button className="flex items-center gap-2 font-semibold md:hidden" onClick={() => setMobile(!mobile)} aria-expanded={mobile}>
            <LibraryBig className="size-4" /> Browse topics
            <ChevronDown className={cn("size-4", mobile && "rotate-180")} />
          </button>
          <Button variant="secondary" size="sm" onClick={() => select("?saved=1")}>
            <Bookmark /> Saved ({savedCount})
          </Button>
        </div>
        <div className={cn(!mobile && "hidden md:block")}>
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
            <Input type="search" className="pl-9" aria-label="Search topics or patterns" placeholder="Find a topic or pattern" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          {!groups.length && <p className="py-2 text-muted-foreground">No matches. Try a shorter keyword.</p>}
          <div className="divide-y">
            {groups.map(({ name, topics, matches }) => {
              const items = topics.flatMap((t) => t.items);
              const active = topics.some((t) => t.id === current);
              const open = Boolean(search) || expanded === name;
              return (
                <div key={name}>
                  <button
                    className="flex w-full cursor-pointer items-center justify-between gap-1 rounded-lg py-3 text-left hover:bg-muted/50"
                    aria-expanded={open}
                    onClick={() => {
                      setQuery("");
                      setExpanded(open && !search ? "" : name);
                    }}
                  >
                    <span>
                      <span className={cn("block font-semibold", active && "text-primary")}>{name}</span>
                      <span className="text-xs text-muted-foreground">{range(items)} · {completed(items, state)}/{items.length} patterns</span>
                    </span>
                    <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground", open && "rotate-180")} />
                  </button>
                  {open && (
                    <ul className="mb-2 flex flex-col gap-1">
                      {matches.map((topic) => {
                        const hit = search && !matchesSearch(topic.name) && topic.items.find((x) => matchesSearch(x.title));
                        return (
                          <li key={topic.id}>
                            <button
                              className={cn("w-full cursor-pointer rounded-xl px-3 py-2 text-left hover:bg-muted", current === topic.id && "bg-accent ring-1 ring-inset ring-primary/35")}
                              aria-current={current === topic.id ? "step" : undefined}
                              onClick={() => select(`?topic=${topic.id}` + (hit ? `&pattern=${encodeURIComponent(hit.key)}` : ""))}
                            >
                              <span className="block">{topic.name}</span>
                              {hit && <span className="block text-xs text-primary">{hit.title}</span>}
                              <span className="text-xs text-muted-foreground">{range(topic.items)} · {completed(topic.items, state)}/{topic.items.length}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
          <Button variant="outline" className="mt-3 w-full" onClick={() => select(shuffledPractice())}>
            <Shuffle /> Mix 10 questions
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
