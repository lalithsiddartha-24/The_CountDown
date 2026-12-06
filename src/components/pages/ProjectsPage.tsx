"use client";

import { ProjectsCard } from "../app/Pillars";
import { PageTitle, useNow } from "../shell/AppShell";

export function ProjectsPage() {
  const now = useNow();
  return (
    <>
      <PageTitle eyebrow="Projects pillar" title="Projects" description="Three AI projects for your resume. Each one uses a block of the learning plan, so learn the days listed, then build." />
      <ProjectsCard now={now} />
    </>
  );
}
