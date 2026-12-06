import type { Metadata } from "next";
import { ProgressPage } from "@/components/pages/ProgressPage";

export const metadata: Metadata = { title: "Progress · Placement Prep" };

export default function Page() {
  return <ProgressPage />;
}

// Pages render in the browser only (data lives in localStorage), so skip instant-navigation validation.
export const instant = false;
