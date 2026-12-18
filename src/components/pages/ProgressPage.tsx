"use client";

import { ActivityCard } from "../app/DailyLog";
import { Kpis, ProgressChart } from "../app/Overview";
import { PillarsSection } from "../app/Pillars";
import { PageTitle, useNow } from "../shell/AppShell";

export function ProgressPage() {
  const now = useNow();
  return (
    <>
      <PageTitle eyebrow="All pillars" title="Progress" description="How far you are, and whether you're on pace for 1 June 2027." />
      <Kpis now={now} />
      <ProgressChart now={now} />
      <PillarsSection now={now} />
      <ActivityCard now={now} />
    </>
  );
}
