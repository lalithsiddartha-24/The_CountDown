"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/app/AccountMenu";
import { Brand } from "@/components/app/Brand";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/app/Countdown";
import { continueAsGuest } from "@/lib/guest";
import { supabaseConfigured } from "@/lib/supabase/env";

export function Landing() {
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
      <main className="enter-content mx-auto flex w-full max-w-3xl flex-col items-center px-5 flex-1 justify-center pt-6 pb-16 text-center">
        <h1 className="display text-[clamp(2rem,4vw,3.25rem)] leading-[1.07] tracking-[-0.055em]">
          Placement prep,<br /><span className="text-primary">one day at a time.</span>
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
          One daily plan for coding, aptitude, core CS and the projects you’ll bring to your interviews.
        </p>
        <div className="mt-8 w-full"><Countdown /></div>
        <Button onClick={enter} size="lg" className="mt-8 gap-3 px-6">Open dashboard <ArrowRight /></Button>
        <p className="mt-3 text-xs text-muted-foreground">No account needed</p>
      </main>
    </div>
  );
}
