"use client";

import { BookOpenCheck, Code2, FolderKanban, LayoutDashboard, ListTodo, MessageSquareText, Undo2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { daysBetween, dayKey, deadline, longDate, parseKey } from "@/lib/dates";
import { useCloudSync, useSync } from "@/lib/sync";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { AccountMenu, SyncStatusLine, ThemeToggle } from "./app/AccountMenu";
import { DailyLog } from "./app/DailyLog";
import { DsaSprint } from "./app/DsaSprint";
import { Mascot } from "./app/Mascot";
import { Overview } from "./app/Overview";
import { PaceBar } from "./app/PaceBar";
import { PillarsSection } from "./app/Pillars";
import { Prompts } from "./app/Prompts";

const NAV = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "pillars", label: "Pillars", Icon: BookOpenCheck },
  { id: "dsa", label: "DSA sprint", Icon: Code2 },
  { id: "projects", label: "Projects", Icon: FolderKanban },
  { id: "log", label: "Daily log", Icon: ListTodo },
  { id: "prompts", label: "Coach prompts", Icon: MessageSquareText },
];

/**
 * App shell. Everything depends on today's date and on localStorage,
 * so it renders only in the browser; the server sends a skeleton.
 */
export function Dashboard() {
  const today = useSyncExternalStore(subscribeClock, () => dayKey(new Date()), () => null);
  const hydrated = useSyncExternalStore(subscribeHydration, () => usePrep.persist.hasHydrated(), () => false);

  useEffect(() => {
    void usePrep.persist.rehydrate();
  }, []);
  useCloudSync();

  if (!today || !hydrated) return <LoadingShell />;
  const now = parseKey(today);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <Sidebar now={now} />
      <div className="min-w-0">
        <MobileBar />
        <main className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-8">
          <PageHeader now={now} />
          <SampleNotice />
          <Overview now={now} />
          <PillarsSection now={now} />
          <DsaSprint now={now} />
          <DailyLog now={now} />
          <Prompts now={now} />
          <Footer />
        </main>
      </div>
      <Mascot now={now} />
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="display grid size-9 place-items-center brut-sm bg-primary text-lg text-primary-foreground">P</span>
      <div className="leading-tight">
        <div className="display text-lg tracking-wide">Placement Prep</div>
        <div className="eyebrow text-muted-foreground">Season 2026–27</div>
      </div>
    </div>
  );
}

function Sidebar({ now }: { now: Date }) {
  const active = useActiveSection();
  const start = usePrep((s) => s.data.start);
  const span = Math.max(1, daysBetween(parseKey(start), deadline()));
  const left = Math.max(0, daysBetween(now, deadline()));

  return (
    <aside className="sticky top-0 hidden h-screen flex-col gap-6 border-r-2 border-ink bg-sidebar p-4 lg:flex">
      <Brand />
      <nav className="flex flex-col gap-0.5" aria-label="Sections">
        {NAV.map(({ id, label, Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            className={cn(
              "flex items-center gap-2.5 border-2 px-2.5 py-2 text-sm font-medium transition-colors",
              active === id
                ? "border-ink bg-sidebar-accent text-sidebar-accent-foreground shadow-[3px_3px_0_0_var(--primary)]"
                : "border-transparent text-muted-foreground hover:border-ink hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </a>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-4">
        <div className="brut bg-card p-3">
          <span className="eyebrow text-muted-foreground uppercase">Placements in</span>
          <div className="display mt-1 text-4xl tabular-nums">
            {left} <span className="text-brand-text">days</span>
          </div>
          <PaceBar value={1 - left / span} color="var(--primary)" className="mt-3" />
          <div className="eyebrow mt-2 text-muted-foreground">1 JUNE 2027</div>
        </div>
        <SidebarAccount />
      </div>
    </aside>
  );
}

function SidebarAccount() {
  const user = useSync((s) => s.user);
  return (
    <div className="flex flex-col gap-2 border-t-2 border-ink pt-4">
      {!user && (
        <div className="flex items-center justify-between">
          <SyncStatusLine />
          <ThemeToggle />
        </div>
      )}
      <AccountMenu />
    </div>
  );
}

function MobileBar() {
  const user = useSync((s) => s.user);
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-ink bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
      <Brand />
      <div className="flex items-center gap-1">
        {!user && <ThemeToggle />}
        <AccountMenu compact />
      </div>
    </header>
  );
}

function PageHeader({ now }: { now: Date }) {
  const canUndo = usePrep((s) => s.history.length > 0);
  const undo = usePrep((s) => s.undo);
  const h = new Date().getHours();
  const greeting = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const left = Math.max(0, daysBetween(now, deadline()));

  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
      <div className="flex flex-col gap-4">
        <span className="eyebrow inline-flex w-fit items-center gap-2 border-2 border-ink bg-card px-3 py-1.5">
          <span className="size-2 rounded-full bg-primary" />
          {longDate(now)}
        </span>
        <h1 className="display text-5xl sm:text-6xl">
          {greeting}.
          <br />
          <span className="text-brand-text">{left} days to go.</span>
        </h1>
      </div>
      <Button variant="outline" onClick={undo} disabled={!canUndo}>
        <Undo2 /> Undo
      </Button>
    </div>
  );
}

function SampleNotice() {
  const sample = usePrep((s) => s.data.sample);
  const startFresh = usePrep((s) => s.startFresh);
  if (!sample) return null;
  return (
    <div className="brut flex flex-wrap items-center justify-between gap-3 bg-card px-4 py-3 text-sm">
      <span>
        <span className="font-medium">Sample data.</span>{" "}
        <span className="text-muted-foreground">Explore the app, then start fresh with your own numbers.</span>
      </span>
      <Button onClick={startFresh}>Start with my own numbers</Button>
    </div>
  );
}

function Footer() {
  const user = useSync((s) => s.user);
  return (
    <footer className="eyebrow border-t-2 border-ink pt-6 text-muted-foreground">
      {user
        ? `Synced to ${user.email}. A copy is also kept on this device, so it works offline.`
        : "Saved on this device only. Sign in to keep your progress on every device."}
    </footer>
  );
}

/** Which section is in view, for highlighting the sidebar link. */
function useActiveSection() {
  const [active, setActive] = useState("overview");
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "0px 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return active;
}

/** Re-check the date every minute, so the page rolls over at midnight. */
function subscribeClock(onChange: () => void) {
  const t = setInterval(onChange, 60_000);
  return () => clearInterval(t);
}

function subscribeHydration(onChange: () => void) {
  return usePrep.persist.onFinishHydration(onChange);
}

function LoadingShell() {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]" aria-busy="true">
      <aside className="hidden border-r bg-sidebar lg:block" />
      <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-8 py-8">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </main>
    </div>
  );
}
