"use client";

import { trackOf } from "@/lib/learn";
import { usePrep } from "@/store/usePrep";
import { CostCard, LearnHeader, LearnPlanCard, LearnTodayCard, TrackPicker } from "../app/LearnPlan";
import { PageTitle, useNow } from "../shell/AppShell";

export function LearnPage() {
  const now = useNow();
  const track = usePrep((s) => trackOf(s.data.learn));
  return (
    <>
      <PageTitle title="AI learning" description={track.name} />
      <TrackPicker />
      {/* Keyed so the open week and day reset when you switch plans. */}
      <LearnHeader key={`h-${track.id}`} now={now} />
      <LearnTodayCard now={now} />
      <LearnPlanCard key={`p-${track.id}`} now={now} />
      <CostCard />
    </>
  );
}
