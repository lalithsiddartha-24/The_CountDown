"use client";

import { ProjectsCard } from "../app/Pillars";
import { PageTitle, useNow } from "../shell/AppShell";

export function ProjectsPage() {
  const now = useNow();
  return (
    <>
      <PageTitle title="Projects" description="Build seven projects alongside your AI roadmap. Check off each milestone once it works." />
      <ProjectsCard now={now} />
    </>
  );
}
