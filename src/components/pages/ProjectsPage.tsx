"use client";

import { ProjectsCard } from "../app/Pillars";
import { PageTitle, useNow } from "../shell/AppShell";

export function ProjectsPage() {
  const now = useNow();
  return (
    <>
      <PageTitle eyebrow="Projects pillar" title="Projects" description="Three AI projects, four weekly milestones each." />
      <ProjectsCard now={now} />
    </>
  );
}
