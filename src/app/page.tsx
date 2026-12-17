import { Suspense } from "react";
import { Background } from "@/components/background";
import { Dashboard, DashboardSkeleton } from "@/components/dashboard";

export default function Home() {
  return (
    <>
      <Background />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </>
  );
}
