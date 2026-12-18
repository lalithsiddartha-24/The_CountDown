import type { Metadata } from "next";
import { AptitudePage } from "@/components/pages/AptitudePage";

export const metadata: Metadata = { title: "Aptitude roadmap · Placement Prep" };

export default function Page() {
  return <AptitudePage />;
}

// The shell waits for local progress before rendering the roadmap.
export const instant = false;
