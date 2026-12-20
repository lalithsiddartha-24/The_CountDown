"use client";

import { DepthField } from "../shell/DepthField";
import { Fragment, useSyncExternalStore } from "react";
import { Orbit } from "./Orbit";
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
  const start = timeline && parseKey(timeline.start);
  const elapsed = start && timeline ? Math.max(0, Math.min(1,
    daysBetween(start, timeline.now) / Math.max(1, daysBetween(start, deadline())))) : 0;
  return (
    <section className="countdown" aria-label="Placement countdown">
      {start && <DepthField compact />}
      <div className="time-panel">
        <p className="mb-3 flex flex-wrap items-center justify-between gap-1 text-sm font-medium">Campus placements <span className="text-xs text-muted-foreground">{target}</span></p>
        <Clock />
        {start && (
          <div className="timeline">
            <div className="flex justify-between gap-2 text-xs text-muted-foreground">
              <span>Since {shortDate(start)} {start.getFullYear()}</span>
              <span className="font-mono">{Math.round(elapsed * 100)}% elapsed</span>
            </div>
            <div className="mt-2 h-1 rounded-full bg-border">
              <div className="h-full rounded-full bg-primary" style={{ width: elapsed * 100 + "%" }} />
            </div>
          </div>
        )}
      </div>
      {start && <Orbit elapsed={elapsed} />}
    </section>
  );
}

function Clock() {
  // Read wall time instead of decrementing so suspended tabs catch up immediately.
  const now = useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 1000), () => null);
  const values = now === null ? null : countdownParts(now * 1000);

  return (
    <div role="timer" aria-live="off" className="clock">
      {units.map((unit, i) => (
        <Fragment key={unit}>
          {i > 0 && <i aria-hidden="true">:</i>}
          <div>
            <span key={values?.[i]} className="font-mono font-medium">{values ? String(values[i]).padStart(2, "0") : "––"}</span>
            <span className="text-xs text-muted-foreground">{unit.toLowerCase()}</span>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
