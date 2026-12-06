"use client";

import { sprintById } from "@/lib/dsa";
import { usePrep } from "@/store/usePrep";
import { DsaTodayCard, NextTarget, PlanCard, SprintHeader } from "../app/DsaSprint";
import { PageTitle, useNow } from "../shell/AppShell";

export function DsaPage() {
  const now = useNow();
  const sprint = sprintById(usePrep((s) => s.data.dsa.sprint));
  return (
    <>
      <PageTitle eyebrow={`DSA · ${sprint.days}-day sprint`} title={sprint.name} description={sprint.goal} />
      <SprintHeader now={now} />
      <DsaTodayCard now={now} />
      <PlanCard now={now} />
      <NextTarget now={now} />
    </>
  );
}
