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
      <PageTitle
        eyebrow={`Learning · ${track.name}`}
        title={
          <>
            {track.id === "roadmap" ? "Tools, RAG, agents," : "Fine-tuning, RAG,"} <span className="text-brand-text">MCP.</span>
          </>
        }
        description="A few tasks a day, with free resources and a check to prove you got it."
      />
      <TrackPicker />
      {/* Keyed so the open week and day reset when you switch plans. */}
      <LearnHeader key={`h-${track.id}`} now={now} />
      <LearnTodayCard now={now} />
      <LearnPlanCard key={`p-${track.id}`} now={now} />
      <CostCard />
    </>
  );
}
