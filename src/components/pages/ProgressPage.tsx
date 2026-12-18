"use client";

import { ActivityCard } from "../app/DailyLog";
import { Kpis, ProgressChart } from "../app/Overview";
import { PillarsSection } from "../app/Pillars";
import { PageTitle, useNow } from "../shell/AppShell";

export function ProgressPage() {
  const now = useNow();
  return (
    <>
      <PageTitle title="Progress" description="Your activity and pace toward 1 June 2027." />
      <Kpis now={now} />
      <ProgressChart now={now} />
      <PillarsSection now={now} />
      <ActivityCard now={now} />
    </>
  );
}
