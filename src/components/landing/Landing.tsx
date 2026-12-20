"use client";

import { SmoothScroll } from "../shell/SmoothScroll";
import { DepthField } from "../shell/DepthField";
import { ArrowDown, ArrowRight, Calculator, CodeXml, FolderKanban, GraduationCap, Layers } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/app/Brand";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/app/Countdown";
import { Orbit } from "@/components/app/Orbit";
import { continueAsGuest } from "@/lib/guest";
import { supabaseConfigured } from "@/lib/supabase/env";

const tracks = [
  [CodeXml, "DSA", "Daily problems"],
  [Calculator, "Aptitude", "Patterns & shortcuts"],
  [Layers, "Core CS", "Interview questions"],
  [GraduationCap, "Learn", "AI roadmap"],
  [FolderKanban, "Projects", "Build milestones"],
] as const;

export function Landing() {
  function enter() {
    continueAsGuest();
    window.location.replace(new URL("/", window.location.origin));
  }

  return (
    <div className="welcome">
      <SmoothScroll />
      <DepthField />
      <header className="intro-nav">
        <Brand href="/welcome" />
        <div className="flex items-center gap-3">
          {supabaseConfigured && <Link className="text-sm hover:underline" href="/login">Sign in</Link>}
          <Button variant="outline" onClick={enter}>Open dashboard <ArrowRight /></Button>
        </div>
      </header>
      <main className="story">
        <div className="instrument"><Orbit /></div>
        <div className="chapters">
          <section>
            <div className="chapter-copy">
              <p className="chapter-index">01 / 03 &nbsp; Campus placements</p>
              <h1>Placement prep,<br /><span>one day at<br className="hidden lg:block" /> a time.</span></h1>
              <p>One daily plan for coding, aptitude, core CS and the projects you’ll bring to your interviews.</p>
              <Button onClick={enter} size="lg">Start preparing <ArrowRight /></Button>
              <a href="#tracks" className="explore"><ArrowDown size={15} /> Explore the plan</a>
            </div>
          </section>
          <section id="tracks">
            <div className="chapter-copy">
              <p className="chapter-index">02 / 03 &nbsp; Study plans</p>
              <h2>Five tracks.<br /><span>One workspace.</span></h2>
              <ul className="mt-7 divide-y border-y">
                {tracks.map(([Icon, name, detail]) => (
                  <li key={name} className="flex items-center gap-3 py-3">
                    <Icon size={18} /><strong className="font-medium">{name}</strong>
                    <span className="ml-auto text-xs text-muted-foreground sm:text-sm">{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <section>
            <div className="chapter-copy">
              <p className="chapter-index">03 / 03 &nbsp; Your timeline</p>
              <h2>Make today<br /><span>count.</span></h2>
              <p>Follow your next task, check your pace and pick up where you left off.</p>
              <Countdown />
              <Button onClick={enter} size="lg">Open dashboard <ArrowRight /></Button>
              <small className="ml-3 text-muted-foreground">No account needed</small>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
