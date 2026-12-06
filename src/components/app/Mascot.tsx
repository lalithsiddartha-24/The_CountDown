"use client";

import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { daysBetween, dayKey, deadline } from "@/lib/dates";
import { sprintToday } from "@/lib/dsa";
import { learnStatus } from "@/lib/learn";
import { activity, nextMilestone, pillars, round1, streak } from "@/lib/pace";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";

/**
 * Tick, the countdown alarm clock. Sits in the corner, says hi once,
 * and gives a tip based on today's numbers each time it's tapped.
 */
export function Mascot({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const tips = useMemo(() => buildTips(data, now), [data, now]);
  const [i, setI] = useState(-1); // -1 = greeting
  const [open, setOpen] = useState(false);
  const [wave, setWave] = useState(0); // bump to replay the wave
  const touched = useRef(false); // once tapped, stop the greeting timers

  // Say hi once a day, shortly after the page opens, then step back.
  useEffect(() => {
    const key = "tick-greeted";
    const today = dayKey(new Date());
    let greeted = false;
    try {
      greeted = localStorage.getItem(key) === today;
      localStorage.setItem(key, today);
    } catch {}
    if (greeted) return;
    const show = setTimeout(() => !touched.current && setOpen(true), 900);
    const hide = setTimeout(() => !touched.current && setOpen(false), 9000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  function tap() {
    touched.current = true;
    setWave((w) => w + 1);
    if (!open) {
      setI((n) => (n < 0 ? 0 : n));
      setOpen(true);
      return;
    }
    setI((n) => (n + 1) % tips.length);
  }

  const text = i < 0 ? "Hi, I'm Tick. I count the days with you. Tap me any time for a tip." : tips[i % tips.length];

  return (
    <div className="pointer-events-none fixed right-3 bottom-20 z-30 flex flex-col items-end gap-2 lg:right-6 lg:bottom-6">
      {open && (
        <div
          role="status"
          className="tick-pop pointer-events-auto relative max-w-[270px] rounded-2xl bg-foreground py-3 pr-8 pl-3.5 text-sm leading-snug text-background shadow-[0_18px_40px_-16px_rgb(0_0_0/0.45)]"
        >
          {text}
          <button
            type="button"
            aria-label="Close tip"
            onClick={() => setOpen(false)}
            className="absolute top-1.5 right-1.5 grid size-5 place-items-center text-background/70 hover:text-background"
          >
            <X className="size-3.5" />
          </button>
          {/* Tail pointing at Tick. */}
          <span className="absolute -bottom-[6px] right-10 size-3.5 rotate-45 rounded-[3px] bg-foreground" />
        </div>
      )}
      <button
        type="button"
        onClick={tap}
        aria-label={open ? "Next tip from Tick" : "Ask Tick for a tip"}
        className="tick-bob pointer-events-auto cursor-pointer outline-none focus-visible:drop-shadow-[0_0_0_var(--ring)]"
      >
        <TickArt key={wave} className="size-14 lg:size-16" />
      </button>
    </div>
  );
}

function buildTips(data: ReturnType<typeof usePrep.getState>["data"], now: Date): string[] {
  const left = Math.max(0, daysBetween(now, deadline()));
  const ps = pillars(data, now);
  const worst = [...ps].sort((a, b) => a.gap / a.total - b.gap / b.total)[0];
  const s = streak(data.log, now, dayKey);
  const today = activity(data.log[dayKey(now)]);
  const next = nextMilestone(data);
  const wd = now.getDay();
  const sp = sprintToday(data.dsa, now);

  const tips: string[] = [];
  if (!sp.st.started) tips.push("Your 30-day DSA sprint hasn't started. Press Start on the Today page.");
  else if (sp.overdue.length > 0)
    tips.push(`${sp.overdue.length} sprint ${sp.overdue.length === 1 ? "problem is" : "problems are"} overdue. Start with LC ${sp.overdue[0].no} ${sp.overdue[0].title}.`);
  else if (sp.next) tips.push(`Next DSA problem: LC ${sp.next.no} ${sp.next.title}. Hint: ${sp.next.pattern}.`);
  const ls = learnStatus(data.learn, now);
  if (!ls.started) tips.push("The 45-day AI plan (fine-tuning, RAG, MCP) has no start date yet. 12 Dec works well, after CodeVita. Set it on Learn.");
  else if (ls.day < 1) tips.push(`Learning starts in ${1 - ls.day} ${1 - ls.day === 1 ? "day" : "days"}. Day 1 is a 1-hour video on how LLMs work. Easy start.`);
  else if (ls.overdue.length > 0) tips.push(`${ls.overdue.length} learning ${ls.overdue.length === 1 ? "task" : "tasks"} to catch up. Do the oldest first; each one is under an hour.`);
  else if (ls.today) tips.push(`Learning day ${ls.day}: ${ls.today.topic}. You've got it when you can: ${ls.today.check.charAt(0).toLowerCase()}${ls.today.check.slice(1)}`);
  if (today === 0) tips.push("Nothing logged today yet. One small item keeps the streak alive. Tick one off on Today.");
  else tips.push(`${today} ${today === 1 ? "item" : "items"} logged today. Nice. Log the next one while it's fresh.`);

  if (worst && worst.behind)
    tips.push(`${worst.name} is ${round1(-worst.gap)} behind pace. Put it first in today's schedule.`);
  else tips.push("You're on pace everywhere. Keep the same rhythm, no need to cram.");

  if (s >= 2) tips.push(`${s}-day streak. Don't break the chain tonight.`);
  if (wd === 0) tips.push("It's Sunday: run the 30-minute mock round. The prompt is on the Coach page.");
  if (wd === 6) tips.push("Tomorrow is Sunday mock day. Revise your weakest topic tonight.");
  if (next) tips.push(`Next project step: ${next.name}, ${next.title}.`);
  tips.push(`${left} days left, about ${Math.floor(left / 7)} weeks. Every day counts, so does rest.`);
  tips.push("Stuck? Copy the Daily schedule prompt from Coach into Claude and get a plan for today.");
  return tips;
}

/** An alarm clock with legs. Original artwork, drawn in the app's ink-and-orange style. */
export function TickArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 100" className={cn("overflow-visible", className)} aria-hidden>
      <g stroke="var(--foreground)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {/* Shadow */}
        <ellipse cx="48" cy="95" rx="24" ry="3.5" fill="var(--foreground)" stroke="none" opacity="0.18" />
        {/* Legs */}
        <path d="M37 78 L33 91" fill="none" />
        <path d="M59 78 L63 91" fill="none" />
        <rect x="26" y="89" width="11" height="5" fill="var(--foreground)" />
        <rect x="59" y="89" width="11" height="5" fill="var(--foreground)" />
        {/* Bells and hammer */}
        <path d="M18 30 A12 12 0 0 1 36 16 Z" fill="var(--brand)" />
        <path d="M78 30 A12 12 0 0 0 60 16 Z" fill="var(--brand)" />
        <path d="M48 14 L48 20" fill="none" />
        <rect x="43" y="9" width="10" height="5" fill="var(--foreground)" />
        {/* Left arm on hip */}
        <path d="M20 56 Q10 58 14 68" fill="none" />
        {/* Right arm, waving */}
        <g className="tick-wave">
          <path d="M76 54 Q88 48 88 36" fill="none" />
          <circle cx="88" cy="33" r="4" fill="var(--card)" />
        </g>
        {/* Body */}
        <circle cx="48" cy="52" r="29" fill="var(--brand)" />
        <circle cx="48" cy="52" r="21" fill="var(--card)" strokeWidth="2.5" />
        {/* Hour marks */}
        <path d="M48 34 L48 37 M48 67 L48 70 M30 52 L33 52 M63 52 L66 52" strokeWidth="2" fill="none" />
        {/* Face */}
        <g className="tick-blink">
          <ellipse cx="41" cy="48" rx="2.8" ry="3.6" fill="var(--foreground)" stroke="none" />
          <ellipse cx="55" cy="48" rx="2.8" ry="3.6" fill="var(--foreground)" stroke="none" />
        </g>
        <circle cx="35.5" cy="56" r="2.6" fill="var(--brand)" stroke="none" opacity="0.55" />
        <circle cx="60.5" cy="56" r="2.6" fill="var(--brand)" stroke="none" opacity="0.55" />
        <path d="M42 56 Q48 62 54 56" fill="none" strokeWidth="2.5" />
      </g>
    </svg>
  );
}
