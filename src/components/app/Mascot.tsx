"use client";

import { Lightbulb, X } from "lucide-react";
import { useMemo, useState } from "react";
import { daysBetween, dayKey, deadline } from "@/lib/dates";
import { sprintToday } from "@/lib/dsa";
import { dayLabel, learnStatus } from "@/lib/learn";
import { activity, nextMilestone, pillars, round1, streak } from "@/lib/pace";
import { usePrep } from "@/store/usePrep";

/** Tips appear only when requested, without covering study controls. */
export function Mascot({ now }: { now: Date }) {
  const data = usePrep((s) => s.data);
  const tips = useMemo(() => buildTips(data, now), [data, now]);
  const [index, setIndex] = useState(-1);
  return (
    <div className="relative">
      {index >= 0 && (
        <div role="status" className="enter-content absolute whitespace-normal bottom-11 left-0 w-48 rounded-xl border bg-card py-3 pr-7 pl-3 text-sm shadow-md">
          {tips[index % tips.length]}
          <button aria-label="Close tip" onClick={() => setIndex(-1)} className="absolute top-2 right-1 p-1"><X className="size-4" /></button>
        </div>
      )}
      <button onClick={() => setIndex(index + 1)} className="flex items-center gap-2 rounded-lg p-2 text-sm text-muted-foreground hover:bg-muted">
        <Lightbulb className="size-4" />{index < 0 ? "Study tip" : "Next tip"}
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
  if (!ls.started) tips.push(`Your ${ls.track.name} for AI has no start date yet. Pick one on Learn.`);
  else if (ls.day < 1) tips.push(`Learning starts in ${1 - ls.day} ${1 - ls.day === 1 ? "day" : "days"}. First up: ${ls.track.days[0].topic}.`);
  else if (ls.overdue.length > 0) tips.push(`${ls.overdue.length} learning ${ls.overdue.length === 1 ? "task" : "tasks"} to catch up. Do the oldest first, one at a time.`);
  else if (ls.rest) tips.push("No learning tasks today, and nothing to catch up. Rest, or read ahead.");
  else if (ls.today) tips.push(`Learning, ${dayLabel(ls.today)}: ${ls.today.topic}. Check yourself: ${ls.today.check}`);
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
