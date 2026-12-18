"use client";

import { useSyncExternalStore } from "react";
import { DEADLINE } from "@/lib/config";
import { countdownParts, daysBetween, deadline, parseKey, shortDate } from "@/lib/dates";

const units = ["Days", "Hours", "Minutes", "Seconds"];
const target = new Date(Date.UTC(DEADLINE.year, DEADLINE.month - 1, DEADLINE.day))
  .toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function subscribe(tick: () => void) {
  const interval = window.setInterval(tick, 1000);
  document.addEventListener("visibilitychange", tick);
  return () => {
    window.clearInterval(interval);
    document.removeEventListener("visibilitychange", tick);
  };
}

export function Countdown({ timeline }: { timeline?: { start: string; now: Date } }) {
  // Read wall time instead of decrementing so suspended tabs catch up immediately.
  const now = useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 1000), () => null);
  const values = now === null ? null : countdownParts(now * 1000);

  const start = timeline && parseKey(timeline.start);
  const elapsed = start && timeline ? Math.max(0, Math.min(1,
    daysBetween(start, timeline.now) / Math.max(1, daysBetween(start, deadline())))) : 0;
  return (
    <section className="countdown" aria-label="Placement countdown">
      <div>
        <p className="mb-3 flex flex-wrap items-center justify-between gap-1 text-sm font-medium">Campus placements <span className="text-xs text-muted-foreground">{target}</span></p>
        <div role="timer" aria-live="off" className="clock">
          {units.map((unit, i) => (
            <div key={unit}>
              <span key={values?.[i]} className="font-mono font-medium">{values ? String(values[i]).padStart(2, "0") : "––"}</span>
              <span className="text-xs text-muted-foreground">{unit.toLowerCase()}</span>
            </div>
          ))}
        </div>
      </div>
      {start && (
        <div className="timeline">
          <div className="flex justify-between gap-2 text-xs">
            <span>Preparation timeline</span>
            <span className="font-mono text-muted-foreground">{Math.round(elapsed * 100)}% elapsed</span>
          </div>
          <div className="my-3 h-1 rounded-full bg-muted">
            <div className="relative h-full rounded-full bg-primary" style={{ width: elapsed * 100 + "%" }}>
              <span className="absolute top-1/2 right-0 size-2 translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-card" />
            </div>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground"><span>{shortDate(start)} {start.getFullYear()}</span><span>{target}</span></div>
        </div>
      )}
    </section>
  );
}
