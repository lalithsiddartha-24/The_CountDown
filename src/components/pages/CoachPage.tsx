"use client";

import { DayFields } from "../app/DailyLog";
import { Prompts } from "../app/Prompts";
import { PageTitle, useNow } from "../shell/AppShell";

export function CoachPage() {
  const now = useNow();
  return (
    <>
      <PageTitle eyebrow="Coach prompts" title="Coach" description="Your six coaching prompts, filled in with today's numbers. Copy one into Claude." />
      <div className="grid items-start gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
        <DayFields />
        <Prompts now={now} />
      </div>
    </>
  );
}
