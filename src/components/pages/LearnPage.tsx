"use client";

import { LearnNetwork } from "../app/LearnNetwork";
import { trackOf } from "@/lib/learn";
import { usePrep } from "@/store/usePrep";
import { CostCard, LearnHeader, LearnPlanCard, LearnTodayCard, TrackPicker } from "../app/LearnPlan";
import { RevisionCard } from "../app/RevisionCard";
import { PageTitle, useNow } from "../shell/AppShell";

export function LearnPage() {
  const now = useNow();
  const track = usePrep((s) => trackOf(s.data.learn));
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <PageTitle title="AI learning" description={track.name} />
        <LearnNetwork />
      </div>
      <TrackPicker />
      {/* Keyed so the open week and day reset when you switch plans. */}
      <LearnHeader key={`h-${track.id}`} now={now} />
      <RevisionCard section="learn" now={now} />
      <LearnTodayCard now={now} />
      <LearnPlanCard key={`p-${track.id}`} now={now} />
      <CostCard />
    </>
  );
}
