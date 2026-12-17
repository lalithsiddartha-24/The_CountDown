"use client";

import { BarChart3, Calculator, Code2, FolderKanban, GraduationCap, MessageSquareText, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, type ReactNode, useContext, useEffect, useSyncExternalStore } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { daysBetween, dayKey, deadline, parseKey } from "@/lib/dates";
import { retrySync, useCloudSync, useSync } from "@/lib/sync";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { AccountMenu, SyncStatusLine, ThemeToggle } from "../app/AccountMenu";
import { Mascot } from "../app/Mascot";
import { PaceBar } from "../app/PaceBar";

export const NAV = [
  { href: "/", label: "Today", Icon: Sun },
  { href: "/dsa", label: "DSA", Icon: Code2 },
  { href: "/aptitude", label: "Aptitude", Icon: Calculator },
  { href: "/learn", label: "Learn", Icon: GraduationCap },
  { href: "/progress", label: "Progress", Icon: BarChart3 },
  { href: "/projects", label: "Projects", Icon: FolderKanban },
  { href: "/coach", label: "Coach", Icon: MessageSquareText },
] as const;

const NowContext = createContext<Date>(new Date(0));
/** Today's date (local midnight), from the shell. */
export const useNow = () => useContext(NowContext);

/**
 * Everything depends on today's date and on localStorage, so pages render
 * only in the browser; the server sends a skeleton.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const today = useSyncExternalStore(subscribeClock, () => dayKey(new Date()), () => null);
  const hydrated = useSyncExternalStore(subscribeHydration, () => usePrep.persist.hasHydrated(), () => false);

  useEffect(() => {
    void usePrep.persist.rehydrate();
  }, []);
  useCloudSync();

  if (!today || !hydrated) return <LoadingShell />;
  const now = parseKey(today);

  return (
    <NowContext.Provider value={now}>
      <div className="min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
        <Sidebar now={now} />
        <div className="min-w-0">
          <MobileTop />
          <main className="mx-auto flex max-w-[1080px] flex-col gap-6 px-4 pt-6 pb-32 sm:px-6 lg:px-10 lg:pt-10 lg:pb-24">
            <SyncAlert />
            {children}
          </main>
        </div>
        <MobileTabs />
        {path !== "/aptitude" && <Mascot now={now} />}
      </div>
    </NowContext.Provider>
  );
}

function useActive() {
  const path = usePathname();
  return (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="display grid size-8 place-items-center rounded-[10px] bg-primary text-lg text-primary-foreground shadow-(--shadow-btn)">P</span>
      <span className="display text-[1.05rem] tracking-[-0.02em]">Placement Prep</span>
    </Link>
  );
}

function Sidebar({ now }: { now: Date }) {
  const isActive = useActive();
  const start = usePrep((s) => s.data.start);
  const user = useSync((s) => s.user);
  const span = Math.max(1, daysBetween(parseKey(start), deadline()));
  const left = Math.max(0, daysBetween(now, deadline()));

  return (
    <aside className="sticky top-0 hidden h-screen flex-col gap-8 overflow-y-auto border-r bg-sidebar px-4 py-6 lg:flex">
      <Brand />
      <nav className="flex flex-col gap-1" aria-label="Pages">
        {NAV.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
              isActive(href) ? "bg-card text-foreground shadow-(--shadow-soft)" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-5">
        <div>
          <div className="eyebrow text-muted-foreground">Placements in</div>
          <div className="display mt-1 text-[1.75rem]">
            {left} <span className="text-brand-text">days</span>
          </div>
          <PaceBar value={1 - left / span} color="var(--brand)" className="mt-3" />
        </div>
        <div className="flex flex-col gap-2 border-t pt-4">
          {!user && (
            <div className="flex items-center justify-between">
              <SyncStatusLine />
              <ThemeToggle />
            </div>
          )}
          <AccountMenu />
        </div>
      </div>
    </aside>
  );
}

function MobileTop() {
  const user = useSync((s) => s.user);
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-background/80 px-4 py-2.5 backdrop-blur-xl lg:hidden">
      <Brand />
      <div className="flex items-center gap-1">
        {!user && <ThemeToggle />}
        <AccountMenu compact />
      </div>
    </header>
  );
}

function MobileTabs() {
  const isActive = useActive();
  return (
    <nav
      aria-label="Pages"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-7 border-t bg-background/90 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {NAV.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(href) ? "page" : undefined}
          className={cn(
            "flex min-w-0 flex-col items-center gap-1 py-2 text-[10px] font-medium sm:text-[11px]",
            isActive(href) ? "text-foreground" : "text-muted-foreground",
          )}
        >
          <span className={cn("grid h-7 w-10 place-items-center sm:w-12", isActive(href) && "rounded-full bg-primary text-primary-foreground")}>
            <Icon className="size-4.5" />
          </span>
          {label}
        </Link>
      ))}
    </nav>
  );
}

/** Shown when the cloud copy can't be read or saved, with what to do about it. */
function SyncAlert() {
  const { status, error } = useSync();
  if (status !== "error") return null;
  return (
    <div role="alert" className="flex flex-wrap items-start gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm">
      <TriangleAlert className="mt-0.5 size-4 flex-none text-destructive" />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-destructive">Sync isn&apos;t working</p>
        <p className="mt-0.5 text-muted-foreground">{error} Your progress is still saved on this device.</p>
      </div>
      <Button variant="outline" size="sm" onClick={retrySync}>
        <RefreshCw /> Retry
      </Button>
    </div>
  );
}

/** Title block at the top of every page. */
export function PageTitle({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        {eyebrow && <span className="eyebrow text-muted-foreground">{eyebrow}</span>}
        <h1 className="display text-[2.1rem] sm:text-[2.75rem]">{title}</h1>
        {description && <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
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
    <div className="min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)]" aria-busy="true">
      <aside className="hidden border-r bg-sidebar lg:block" />
      <main className="mx-auto flex w-full max-w-[1080px] flex-col gap-4 px-4 py-10 lg:px-10">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-80" />
      </main>
    </div>
  );
}
