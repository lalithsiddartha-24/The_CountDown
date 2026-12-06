import type { Metadata } from "next";
import { CoachPage } from "@/components/pages/CoachPage";

export const metadata: Metadata = { title: "Coach prompts · Placement Prep" };

export default function Page() {
  return <CoachPage />;
}

// Pages render in the browser only (data lives in localStorage), so skip instant-navigation validation.
export const instant = false;
