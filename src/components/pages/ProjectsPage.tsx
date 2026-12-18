"use client";

import { ProjectsCard } from "../app/Pillars";
import { PageTitle, useNow } from "../shell/AppShell";

export function ProjectsPage() {
  const now = useNow();
  return (
    <>
      <PageTitle eyebrow="Projects pillar" title="Projects" description="The projects from your 8-week roadmap, ending in a capstone for your resume. Each one builds on the one before." />
      <ProjectsCard now={now} />
    </>
  );
}
