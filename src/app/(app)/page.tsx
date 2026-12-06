import { TodayPage } from "@/components/pages/TodayPage";

export default function Page() {
  return <TodayPage />;
}

// Pages render in the browser only (data lives in localStorage), so skip instant-navigation validation.
export const instant = false;
