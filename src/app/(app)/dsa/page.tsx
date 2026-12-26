import type { Metadata } from "next";
import { DsaPage } from "@/components/pages/DsaPage";

export const metadata: Metadata = { title: "Striver’s A2Z · Placement Prep" };

export default function Page() {
  return <DsaPage />;
}

// Pages render in the browser only (data lives in localStorage), so skip instant-navigation validation.
export const instant = false;
