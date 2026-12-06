"use client";

import { CostCard, LearnHeader, LearnPlanCard, LearnTodayCard } from "../app/LearnPlan";
import { PageTitle, useNow } from "../shell/AppShell";

export function LearnPage() {
  const now = useNow();
  return (
    <>
      <PageTitle
        eyebrow="Learning · 45 days"
        title={
          <>
            Fine-tuning, RAG, <span className="text-brand-text">MCP.</span>
          </>
        }
        description="Learn each idea right before a project needs it. Every day has a few tasks, a free resource and a check to prove you got it."
      />
      <LearnHeader now={now} />
      <LearnTodayCard now={now} />
      <LearnPlanCard now={now} />
      <CostCard />
    </>
  );
}
