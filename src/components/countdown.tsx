"use client";

import { AnimatePresence, motion } from "motion/react";
import { DEADLINE } from "@/lib/config";
import { useNowSeconds } from "@/lib/clock";
import { pad } from "@/lib/dates";
import { cn } from "./ui";

function Digit({ value }: { value: string }) {
  return (
    <span className="relative inline-flex h-[1.08em] w-[0.62em] justify-center overflow-hidden">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: "-85%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "85%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Unit({ value, label, primary }: { value: string; label: string; primary?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={cn(
          "flex items-baseline font-mono font-medium leading-none tracking-tight tabular-nums",
          "text-[clamp(2rem,6vw,3.4rem)]",
          primary ? "text-zinc-50" : "text-zinc-400"
        )}
      >
        {value.split("").map((d, i) => (
          <Digit key={i} value={d} />
        ))}
      </div>
      <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-600">{label}</span>
    </div>
  );
}

function Sep() {
  return <span className="pb-4 font-mono text-2xl text-zinc-700 sm:text-3xl">:</span>;
}

export function Countdown() {
  const now = useNowSeconds();
  if (now === null) {
    return (
      <div className="flex items-center justify-center gap-5 sm:gap-7">
        {["days", "hrs", "min", "sec"].map((l) => (
          <div key={l} className="skeleton h-14 w-16 rounded-xl sm:h-16 sm:w-20" />
        ))}
      </div>
    );
  }
  const s = Math.max(0, Math.floor((DEADLINE.getTime() - now) / 1000));
  const days = Math.floor(s / 86400);

  return (
    <div className="flex items-center justify-center gap-3 sm:gap-5" role="timer" aria-label={`${days} days left`}>
      <Unit value={String(days)} label="days" primary />
      <Sep />
      <Unit value={pad(Math.floor((s % 86400) / 3600))} label="hrs" />
      <Sep />
      <Unit value={pad(Math.floor((s % 3600) / 60))} label="min" />
      <Sep />
      <Unit value={pad(s % 60)} label="sec" />
    </div>
  );
}
