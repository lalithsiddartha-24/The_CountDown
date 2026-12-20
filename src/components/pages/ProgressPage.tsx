"use client";

import { ProgressRings } from "../app/ProgressRings";
import { ActivityCard } from "../app/DailyLog";
import { Kpis, ProgressChart } from "../app/Overview";
import { PillarsSection } from "../app/Pillars";
import { NeuralNetwork } from "../shell/NeuralNetwork";
import { PageTitle, useNow } from "../shell/AppShell";

export function ProgressPage() {
  const now = useNow();
  return (
    <>
      <div className="network-heading">
        <PageTitle title="Progress" description="Your activity and pace toward 1 June 2027." />
        <NeuralNetwork variant="layers" />
      </div>
      <Kpis now={now} />
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <ProgressRings now={now} />
        <ProgressChart now={now} />
      </div>
      <PillarsSection now={now} />
      <ActivityCard now={now} />
    </>
  );
}
