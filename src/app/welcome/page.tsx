import type { Metadata } from "next";
import { Landing } from "@/components/landing/Landing";

export const metadata: Metadata = {
  title: "Placement Prep · Get placement-ready, one day at a time",
  description: "A daily checklist for DSA, aptitude, CS fundamentals and AI projects, paced to your placement date.",
};

export default function WelcomePage() {
  return <Landing />;
}
