import type { Metadata } from "next";
import { LearnPage } from "@/components/pages/LearnPage";

export const metadata: Metadata = { title: "Learning plan · Placement Prep" };

export default function Page() {
  return <LearnPage />;
}

// Pages render in the browser only (data lives in localStorage), so skip instant-navigation validation.
export const instant = false;
