"use client";

import { Bookmark, Check, ChevronDown, CircleCheck, Eye, EyeOff, RotateCcw } from "lucide-react";
import { useId, useState } from "react";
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

function ExerciseRow({ item, index, open, onOpen, blind, revealed, onReveal }: {
  item: Exercise;
  index: number;
  open: boolean;
  onOpen: () => void;
  blind: boolean;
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
    <section className={cn("rounded-2xl border", open && "border-chart-2/35")}>
      <div className="flex items-center gap-1 pr-2">
        <h3 className="min-w-0 flex-1">
          <button
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 text-left font-semibold hover:bg-muted/60"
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
            {done ? <CircleCheck aria-label="Completed" className="size-6 shrink-0 text-chart-2" /> :
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted font-mono text-xs">{index + 1}</span>}
            <span className="flex-1">{label}</span>
            <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground", open && "rotate-180")} />
          </button>
        </h3>
        <Button
          size="icon" variant="ghost" aria-pressed={saved}
          title={saved ? "Remove bookmark" : "Save for review"}
          aria-label={`${saved ? "Remove bookmark" : "Save for review"} · ${label}`}
          onClick={() => toggleSaved(item.key)}
        >
          <Bookmark className={saved ? "fill-chart-2 text-chart-2" : "text-muted-foreground"} />
        </Button>
      </div>
      <div hidden={!open} id={id}>
        <div className="flex flex-col gap-4 px-4 pt-1 pb-4 leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
          {lesson && !blind && (
            <>
              <p>{lesson.method}</p>
              <div className="space-y-2 rounded-xl bg-chart-2/[0.07] p-4">
                <div className="eyebrow font-semibold text-chart-2">Worked example</div>
                <p className="font-medium">{lesson.example}</p>
                <p>{lesson.solution}</p>
              </div>
            </>
          )}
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
            <div role="status" className="space-y-2 rounded-xl bg-muted p-4">
              <div className="eyebrow text-muted-foreground">Solution · {item.title}</div>
              <p>{item.answer}</p>
              {blind && lesson && <p>{lesson.method}</p>}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 whitespace-normal">
            <Button variant="outline" size="sm" aria-expanded={revealed} onClick={onReveal}>
              {revealed ? "Hide answer" : "Show answer"}
            </Button>
            <Button variant={done ? "secondary" : "default"} size="sm" aria-pressed={done} onClick={() => toggleExercise(item.key)}>
              {done ? <><RotateCcw /> Undo completion</> : <><Check /> Mark done</>}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
