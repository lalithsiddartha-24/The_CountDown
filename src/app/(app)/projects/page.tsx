import type { Metadata } from "next";
import { ProjectsPage } from "@/components/pages/ProjectsPage";

export const metadata: Metadata = { title: "Projects · Placement Prep" };

export default function Page() {
  return <ProjectsPage />;
}

// Pages render in the browser only (data lives in localStorage), so skip instant-navigation validation.
export const instant = false;
