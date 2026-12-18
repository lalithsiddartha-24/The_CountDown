"use client";

import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronDown, CircleCheck, Eye, EyeOff, RotateCcw, Zap } from "lucide-react";
import { type Ref, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { completed, type Exercise } from "@/lib/aptitude/plan";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";

export function AptitudePractice({ items, study, pattern }: { items: Exercise[]; study: boolean; pattern?: string | null }) {
  const aptitude = usePrep((s) => s.data.aptitude);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [blind, setBlind] = useState(!study);
  const [open, setOpen] = useState(() => (items.find((x) => x.key === pattern) ?? items.find((x) => !aptitude.done[x.key]) ?? items[0])?.key);
  const activeHeading = useRef<HTMLButtonElement>(null);
  const showTopic = !blind && items.some((item) => item.topic !== items[0].topic);

  function advance(key: string) {
    setOpen(key);
    requestAnimationFrame(() => {
      activeHeading.current?.focus({ preventScroll: true });
      activeHeading.current?.scrollIntoView({ block: "start" });
    });
  }

  if (!items.length) {
    return (
      <p className="rounded-xl bg-muted p-5 text-sm text-muted-foreground">
        Use the bookmark beside a question to save it here for another attempt.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <span className="eyebrow text-muted-foreground">
          {completed(items, aptitude)} of {items.length} done
        </span>
        {study && (
          <Button variant="secondary" size="sm" aria-pressed={blind} onClick={() => {
            setRevealed([]);
            setBlind(!blind);
          }}>
            {blind ? <><Eye /> Show lessons</> : <><EyeOff /> Practice without hints</>}
          </Button>
        )}
      </div>
      {items.map((item, i) => (
        <ExerciseRow
          key={item.key}
          item={item}
          index={i}
          blind={blind}
          showTopic={showTopic}
          headingRef={open === item.key ? activeHeading : undefined}
          onPrevious={i > 0 ? () => advance(items[i - 1].key) : undefined}
          onNext={i + 1 < items.length ? () => advance(items[i + 1].key) : undefined}
          revealed={revealed.includes(item.key)}
          onReveal={() => setRevealed((shown) => shown.includes(item.key)
            ? shown.filter((key) => key !== item.key)
            : [...shown, item.key])}
          open={open === item.key}
          onOpen={() => setOpen(open === item.key ? "" : item.key)}
        />
      ))}
    </div>
  );
}

function ExerciseRow({ item, index, open, onOpen, blind, showTopic, headingRef, onPrevious, onNext, revealed, onReveal }: {
  item: Exercise;
  index: number;
  open: boolean;
  onOpen: () => void;
  blind: boolean;
  showTopic: boolean;
  headingRef?: Ref<HTMLButtonElement>;
  onPrevious?: () => void;
  onNext?: () => void;
  revealed: boolean;
  onReveal: () => void;
}) {
  const id = useId();
  const done = usePrep((s) => Boolean(s.data.aptitude.done[item.key]));
  const saved = usePrep((s) => Boolean(s.data.aptitude.saved[item.key]));
  const { toggleExercise, toggleSaved } = usePrep.getState();
  const [draft, setDraft] = useState("");
  const lesson = item.lesson;
  const label = blind ? `Question ${index + 1}` : item.title;

  return (
    <section className={cn("rounded-2xl border", open && "border-primary/35")}>
      <div className="flex items-center gap-1 pr-2">
        <h3 className="min-w-0 flex-1">
          <button
            ref={headingRef}
            className="flex w-full scroll-mt-16 cursor-pointer items-center gap-3 rounded-xl p-3 text-left font-semibold hover:bg-muted/60 lg:scroll-mt-4"
            aria-expanded={open}
            aria-controls={id}
            onClick={(event) => {
              const button = event.currentTarget;
              onOpen();
              if (!open) requestAnimationFrame(() => {
                if (button.getBoundingClientRect().top < 65) button.scrollIntoView({ block: "center" });
              });
            }}
          >
            {done ? <CircleCheck aria-label="Completed" className="size-6 shrink-0 text-success" /> :
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted font-mono text-xs">{index + 1}</span>}
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
              {showTopic && <span className="eyebrow mb-1 block text-muted-foreground">{item.topic}</span>}
              {label}
            </span>
            <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
          </button>
        </h3>
        <Button
          size="icon" variant="ghost" aria-pressed={saved}
          title={saved ? "Remove bookmark" : "Save for review"}
          aria-label={`${saved ? "Remove bookmark" : "Save for review"} · ${label}`}
          onClick={() => toggleSaved(item.key)}
        >
          <Bookmark className={saved ? "fill-primary text-primary" : "text-muted-foreground"} />
        </Button>
      </div>
      <div hidden={!open} id={id}>
        <div className="enter-content flex max-w-[76ch] flex-col gap-4 px-4 pt-2 pb-4 text-[15px] leading-7 whitespace-pre-wrap [overflow-wrap:anywhere]">
          {lesson && !blind && <WorkedExample item={item} />}
          <label className="flex flex-col gap-2">
            <span className="eyebrow text-muted-foreground">{blind ? "Solve first, then check your answer" : "Your turn"}</span>
            <span className="font-medium">{item.question}</span>
            <Textarea
              placeholder="Your answer or working…"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              autoComplete="off"
            />
          </label>
          {revealed && (
            <div role="status" className="enter-content space-y-2 rounded-xl bg-muted p-4">
              <div className="eyebrow text-muted-foreground">Solution · {item.title}</div>
              <p>{item.answer}</p>
              {blind && (lesson ? <WorkedExample item={item} /> : <Shortcut text={item.shortcut} />)}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 whitespace-normal">
            <Button variant="outline" size="sm" aria-expanded={revealed} onClick={onReveal}>
              {revealed ? "Hide answer" : "Show answer"}
            </Button>
            <Button variant={done ? "secondary" : "default"} size="sm" aria-pressed={done} onClick={() => toggleExercise(item.key)}>
              {done ? <><RotateCcw /> Undo completion</> : <><Check /> Mark done</>}
            </Button>
            {onPrevious && (
              <Button variant="ghost" size="sm" onClick={onPrevious}>
                <ArrowLeft /> Previous question
              </Button>
            )}
            {onNext && (
              <Button variant="ghost" size="sm" className="ml-auto" onClick={onNext}>
                Next question <ArrowRight />
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Shortcut({ text }: { text: string }) {
  return (
    <div className="formula space-y-2 rounded-xl border bg-surface px-4 py-3">
      <h4 className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Zap className="size-4" /> Exam shortcut
      </h4>
      <p className="font-mono text-[13px] leading-6">{text}</p>
    </div>
  );
}

function WorkedExample({ item }: { item: Exercise }) {
  const { lesson } = item;
  if (!lesson) return null;
  return (
    <div className="space-y-3">
      <div>
        <h4 className="eyebrow mb-1 text-muted-foreground">Worked example</h4>
        <p className="font-medium">{lesson.example}</p>
      </div>
      <Shortcut text={item.shortcut} />
      <details className="group rounded-xl border px-4">
        <summary className="flex list-none items-center justify-between gap-2 py-3 font-medium">
          Traditional method
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="enter-content space-y-2 border-t pt-3 pb-4">
          <p>{lesson.method}</p>
          <p>{lesson.solution}</p>
        </div>
      </details>
    </div>
  );
}
