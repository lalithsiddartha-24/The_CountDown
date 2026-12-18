"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ThemeToggle } from "@/components/app/AccountMenu";
import { Brand, Summit } from "@/components/app/Summit";
import { Button } from "@/components/ui/button";
import { daysBetween, deadline } from "@/lib/dates";
import { continueAsGuest } from "@/lib/guest";
import { supabaseConfigured } from "@/lib/supabase/env";

export function Landing() {
  const days = useSyncExternalStore(
    () => () => {},
    () => Math.max(0, daysBetween(new Date(), deadline())),
    () => null,
  );

  function enter() {
    continueAsGuest();
    // Re-run the root rewrite with the new guest cookie.
    window.location.replace(new URL("/", window.location.origin));
  }

  return (
    <div className="welcome relative isolate flex min-h-svh flex-col overflow-hidden">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-12 sm:py-8">
        <Brand href="/welcome" />
        <div className="flex items-center gap-2 sm:gap-4">
          <ThemeToggle />
          {supabaseConfigured && <Button variant="outline" render={<Link href="/login" />} nativeButton={false}>Sign in</Button>}
        </div>
      </header>
      <main className="enter-content mx-auto flex w-full max-w-3xl flex-col items-center px-5 pt-[clamp(2rem,9svh,8rem)] pb-[34svh] text-center">
        <div className="mb-6 flex items-center gap-2 text-sm font-medium text-brand-text">
          <span className="size-1.5 rounded-full bg-primary" />
          {days === null ? "Placement season 2027" : `${days} days to placements`}
        </div>
        <h1 className="display text-[clamp(2.35rem,5.4vw,4.6rem)] leading-[1.07] tracking-[-0.055em]">
          Placement prep,<br /><span className="text-primary">one day at a time.</span>
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
          One daily plan for coding, aptitude, core CS and the projects you’ll bring to your interviews.
        </p>
        <Button onClick={enter} size="lg" className="mt-8 gap-3 px-6">Open dashboard <ArrowRight /></Button>
        <p className="mt-3 text-xs text-muted-foreground">No account needed</p>
      </main>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[38svh] max-h-[32vw] min-h-[190px]"><Summit /></div>
    </div>
  );
}
