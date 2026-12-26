"use client";

import { Check, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import type { PlanItem } from "@/lib/dsa";
import { usePrep } from "@/store/usePrep";
import { cn } from "@/lib/utils";

export function ProblemRow({ item, date, context }: { item: PlanItem; date?: string; context?: string }) {
  const done = usePrep((s) => Boolean(s.data.dsa.done[item.key]));
  const toggle = usePrep((s) => s.toggleProblem);
  return (
    <li className="py-1.5 text-sm">
      {context && <p className="pt-1 text-xs text-primary">{context}</p>}
      <div className="flex items-center gap-3">
        {item.kind === "Problem" ? (
          <button
            type="button"
            role="checkbox"
            aria-checked={done}
            aria-label={item.title}
            onClick={() => {
              toggle(item.key, item.title);
              if (!done) toast.success("Solved", { description: item.title });
            }}
            className="group grid size-9 shrink-0 place-items-center -mx-1"
          >
            <span
              className={cn(
                "grid size-5 place-items-center rounded-md border border-muted-foreground transition-colors group-hover:border-primary",
                done && "border-primary bg-primary text-primary-foreground",
              )}
            >
              {done && <Check className="check-in size-4" />}
            </span>
          </button>
        ) : (
          <span className="text-xs text-muted-foreground">{item.kind}</span>
        )}
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "min-w-0 flex-1 break-words font-medium hover:text-primary",
            done && "line-through text-muted-foreground",
          )}
        >
          {item.title}{" "}
          <span className="inline-block text-xs font-normal text-muted-foreground">
            {item.linkLabel} <ExternalLink className="inline size-3 opacity-60" />
          </span>
        </a>
        {date && <span className="shrink-0 text-xs text-muted-foreground">{date}</span>}
      </div>
    </li>
  );
}
