import type { Metadata } from "next";
import { CorePage } from "@/components/pages/CorePage";

export const metadata: Metadata = { title: "Core CS · Placement Prep" };

export default function Page() {
  return <CorePage />;
}

export const instant = false;
