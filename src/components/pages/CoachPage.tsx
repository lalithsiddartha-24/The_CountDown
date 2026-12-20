"use client";

import { DayFields } from "../app/DailyLog";
import { Prompts } from "../app/Prompts";
import { NeuralNetwork } from "../shell/NeuralNetwork";
import { PageTitle, useNow } from "../shell/AppShell";

export function CoachPage() {
  const now = useNow();
  return (
    <>
      <div className="network-heading">
        <PageTitle title="Coach" description="Copy a prompt tailored to your current progress." />
        <NeuralNetwork variant="layers" />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
        <DayFields />
        <Prompts now={now} />
      </div>
    </>
  );
}
