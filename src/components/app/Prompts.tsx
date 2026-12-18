"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PROJECT_NAMES, type ProjectName } from "@/lib/config";
import { coreStatus } from "@/lib/core";
import { aptitudeStatus } from "@/lib/aptitude/plan";
import { sprintToday } from "@/lib/dsa";
import { buildPrompt, PROMPT_TABS, type PromptId } from "@/lib/prompts";
import type { PromptInputs } from "@/lib/types";
import { usePrep } from "@/store/usePrep";

type Field = { key: keyof PromptInputs; label: string; kind?: "area" | "project" | "level" };

const INPUTS: Record<PromptId, Field[]> = {
  daily: [],
  dsa: [
    { key: "dsaTopic", label: "Topic" },
    { key: "dsaProblem", label: "Problem" },
  ],
  apt: [
    { key: "aptTopic", label: "Topic" },
    { key: "aptLevel", label: "Your level", kind: "level" },
  ],
  cs: [{ key: "csTopic", label: "Topic" }],
  proj: [
    { key: "project", label: "Project", kind: "project" },
    { key: "stuck", label: "Stuck on (error or description)", kind: "area" },
  ],
  mock: [{ key: "project", label: "Project for the project question", kind: "project" }],
};

export function Prompts({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const setInput = usePrep((s) => s.setInput);
  const [tab, setTab] = useState<PromptId>(now.getDay() === 0 ? "mock" : "daily");
  const [copied, setCopied] = useState<"" | "ok" | "select">("");
  const pre = useRef<HTMLPreElement>(null);
  const text = buildPrompt(tab, data, now);
  const core = coreStatus(data.core);
  const exercise = aptitudeStatus(data.aptitude, now).today?.items.find((x) => !data.aptitude.done[x.key]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      const range = document.createRange();
      if (pre.current) range.selectNodeContents(pre.current);
      const sel = getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      setCopied("select");
    }
    setTimeout(() => setCopied(""), 2500);
  }

  return (
    <Card id="prompts">
      <CardHeader className="border-b">
        <CardTitle>Coach prompts</CardTitle>
        <CardDescription>Your six coaching prompts, filled in with today&apos;s numbers. Copy one into Claude.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Tabs value={tab} onValueChange={(v) => setTab(v as PromptId)}>
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-2xl bg-muted p-1 group-data-horizontal/tabs:h-auto">
            {PROMPT_TABS.map((t) => (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className="h-8 flex-none rounded-full px-3.5 data-active:bg-card data-active:shadow-(--shadow-soft) dark:data-active:bg-card"
              >
                {t.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="flex flex-col gap-4">
            {tab === "daily" && (
              <p className="text-sm text-muted-foreground">
                Built from your pillar numbers and the Today card. Nothing to fill in here.
              </p>
            )}
            {tab === "dsa" && <FromSprint now={now} />}
            {tab === "apt" && exercise && (
              <Button variant="outline" size="sm" className="w-fit" onClick={() =>
                setInput("aptTopic", exercise.lesson ? `${exercise.topic} · ${exercise.title}` : exercise.topic)
              }>
                Use today&apos;s pattern
              </Button>
            )}
            {tab === "cs" && (
              <p className="text-sm text-muted-foreground">
                {core.subject} · {core.next?.title ?? "Review"}
                {core.next && <Button size="sm" variant="outline" className="mt-2 block" onClick={() => setInput("csTopic", core.next?.title ?? "")}>Use current lesson</Button>}
              </p>
            )}
            {INPUTS[tab].map((f) => (
              <div key={f.key} className="grid gap-1.5">
                <Label htmlFor={`p-${f.key}`}>{f.label}</Label>
                {f.kind === "project" ? (
                  <ToggleGroup
                    value={[data.inputs.project]}
                    onValueChange={(v) => v[0] && setInput("project", v[0] as ProjectName)}
                    variant="outline"
                    size="sm"
                    spacing={1}
                    className="flex-wrap"
                  >
                    {PROJECT_NAMES.map((n) => (
                      <ToggleGroupItem key={n} value={n} className="px-3 text-xs">
                        {n}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                ) : f.kind === "level" ? (
                  <ToggleGroup
                    value={[data.inputs.aptLevel]}
                    onValueChange={(v) => v[0] && setInput("aptLevel", v[0] as PromptInputs["aptLevel"])}
                    variant="outline"
                    size="sm"
                    spacing={0}
                  >
                    <ToggleGroupItem value="beginner" className="px-3 text-xs">
                      Beginner
                    </ToggleGroupItem>
                    <ToggleGroupItem value="have done basics" className="px-3 text-xs">
                      Done the basics
                    </ToggleGroupItem>
                  </ToggleGroup>
                ) : f.kind === "area" ? (
                  <Textarea
                    id={`p-${f.key}`}
                    className="min-h-24"
                    value={data.inputs[f.key]}
                    onChange={(e) => setInput(f.key, e.target.value as never)}
                  />
                ) : (
                  <Input id={`p-${f.key}`} value={data.inputs[f.key]} onChange={(e) => setInput(f.key, e.target.value as never)} />
                )}
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border">
            <div className="flex items-center justify-between border-b bg-muted/60 px-3 py-1.5">
              <span className="eyebrow">{PROMPT_TABS.find((t) => t.id === tab)?.name} prompt</span>
              <Button size="sm" onClick={copy}>
                {copied === "ok" ? <Check /> : <Copy />}
                {copied === "ok" ? "Copied" : copied === "select" ? "Press Ctrl+C" : "Copy"}
              </Button>
            </div>
            <pre
              ref={pre}
              className="max-h-[460px] overflow-auto bg-card p-4 font-mono text-[12.5px] leading-relaxed break-words whitespace-pre-wrap"
            >
              {text}
            </pre>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/** One click to fill the DSA prompt with the next unsolved problem from the sprint plan. */
function FromSprint({ now }: { now: Date }) {
  const dsa = usePrep((s) => s.data.dsa);
  const setInput = usePrep((s) => s.setInput);
  const { next } = sprintToday(dsa, now);
  if (!next) return null;
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-dashed border-input bg-muted/40 p-3 text-sm">
      <span>
        Next in your sprint: <span className="font-medium">LC {next.no} {next.title}</span>
      </span>
      <Button
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={() => {
          setInput("dsaTopic", `${next.concept}: ${next.pattern}`);
          setInput("dsaProblem", `LC ${next.no} ${next.title}`);
        }}
      >
        Use this problem
      </Button>
    </div>
  );
}
