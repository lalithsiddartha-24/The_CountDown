"use client";

import { NeuralNetwork } from "./NeuralNetwork";
import { DepthField } from "./DepthField";
import { RouteIndicator, SpatialFeedback } from "./Interaction";
import { PanelLeftClose, PanelLeftOpen, ChartNoAxesColumn, Calculator, CodeXml, FolderKanban, GraduationCap, Sparkles, CalendarDays, Layers, Ellipsis } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, type ReactNode, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { dayKey, parseKey } from "@/lib/dates";
import { retrySync, useCloudSync, useSync } from "@/lib/sync";
import { cn } from "@/lib/utils";
import { usePrep } from "@/store/usePrep";
import { AccountMenu, SyncStatusLine } from "../app/AccountMenu";
import { Mascot } from "../app/Mascot";
import { Brand } from "../app/Brand";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export const NAV = [
  { href: "/", label: "Today", Icon: CalendarDays },
  { href: "/dsa", label: "DSA", Icon: CodeXml },
  { href: "/aptitude", label: "Aptitude", Icon: Calculator },
  { href: "/core", label: "Core CS", Icon: Layers },
  { href: "/learn", label: "Learn", Icon: GraduationCap },
  { href: "/projects", label: "Projects", Icon: FolderKanban },
  { href: "/progress", label: "Progress", Icon: ChartNoAxesColumn },
  { href: "/coach", label: "Coach", Icon: Sparkles },
] as const;

const NowContext = createContext<Date>(new Date(0));
/** Today's date (local midnight), from the shell. */
export const useNow = () => useContext(NowContext);

/**
 * Everything depends on today's date and on localStorage, so pages render
 * only in the browser; the server sends a skeleton.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [compact, setCompact] = useState(false);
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
      <div className={cn("isolate min-h-screen lg:grid transition-[grid-template-columns] duration-200", compact ? "lg:grid-cols-[72px_minmax(0,1fr)]" : "lg:grid-cols-[232px_minmax(0,1fr)]")}>
        {(path === "/" || path === "/progress") && <DepthField />}
        <Sidebar now={now} compact={compact} toggle={() => setCompact(!compact)} />
        <div className="min-w-0">
          <MobileTop />
          <main key={path} className="enter-content mx-auto flex max-w-[1200px] flex-col gap-4 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 lg:gap-6 lg:px-8 lg:pt-8 lg:pb-12 xl:px-12">
            <SyncAlert />
            {children}
          </main>
        </div>
        <MobileTabs />
        <SpatialFeedback />
      </div>
    </NowContext.Provider>
  );
}

function useActive() {
  const path = usePathname();
  return (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
}

function Sidebar({ now, compact, toggle }: { now: Date; compact: boolean; toggle: () => void }) {
  const isActive = useActive();
  const user = useSync((s) => s.user);
  return (
    <aside className="workspace-sidebar whitespace-nowrap sticky top-0 hidden h-screen flex-col overflow-y-auto border-r bg-sidebar px-3 py-6 lg:flex">
      <div className={cn("flex items-center", compact ? "justify-center" : "justify-between pl-1")}>
        {!compact && <Brand />}
        <Button size="icon-sm" variant="ghost" className="text-muted-foreground" aria-label={compact ? "Expand sidebar" : "Collapse sidebar"} onClick={toggle}>
          {compact ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>
      </div>
      <nav className="relative mt-8 mb-8 flex flex-col gap-8" aria-label="Pages">
        <RouteIndicator />
        {[
          { name: "Workspace", links: [NAV[0], NAV[6], NAV[7]] },
          { name: "Study plans", links: NAV.slice(1, 6) },
        ].map(({ name, links }) => (
          <div key={name} className="space-y-1">
            <div className={compact ? "sr-only" : "mb-2 px-3 text-[11px] font-medium tracking-widest text-muted-foreground uppercase"}>{name}</div>
            {links.map(({ href, label, Icon }) => {
              const link = (
                <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
                  aria-label={label}
                  className={cn("side-link flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium", compact && "justify-center",
                    isActive(href) ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                  <Icon className="size-[18px]" strokeWidth={1.75} />{!compact && label}
                </Link>
              );
              return compact ? (
                <Tooltip key={href}>
                  <TooltipTrigger render={link} />
                  <TooltipContent side="right" sideOffset={12}>{label}</TooltipContent>
                </Tooltip>
              ) : link;
            })}
          </div>
        ))}
      </nav>
      {!compact && <div className="sidebar-network"><NeuralNetwork variant="brain" /></div>}
      <div className="mt-auto flex flex-col gap-3">
        <div className={compact ? "flex flex-col items-center" : "flex items-center justify-between px-1"}>
          {!compact && <Mascot now={now} />}
        </div>
        <div className="space-y-3 border-t px-1 pt-5">
          {!compact && !user && <SyncStatusLine />}
          <AccountMenu compact={compact} />
        </div>
      </div>
    </aside>
  );
}

function MobileTop() {
  return (
    <header className="mobile-glass sticky top-0 z-20 flex items-center justify-between border-b bg-background/80 px-4 py-2.5 lg:hidden">
      <Brand />
      <div className="flex items-center gap-1">
        <NeuralNetwork variant="brain" />
        <AccountMenu compact />
      </div>
    </header>
  );
}

function MobileTabs() {
  const isActive = useActive();
  const more = NAV.slice(4);
  const active = more.find((n) => isActive(n.href));
  const MoreIcon = active?.Icon ?? Ellipsis;
  const tab = "flex min-w-0 flex-col items-center gap-1 py-3 text-[11px] font-medium text-muted-foreground";
  return (
    <nav aria-label="Pages" className="mobile-glass fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] lg:hidden">
      <RouteIndicator mobile />
      {NAV.slice(0, 4).map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
          className={cn(tab, isActive(href) && "font-semibold text-primary")}>
          <Icon className="size-5" />{label}
        </Link>
      ))}
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="More pages" aria-current={active ? "page" : undefined} className={cn(tab, active && "text-primary")}>
          <MoreIcon className="size-5" />{active?.label ?? "More"}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="top" className="mr-2 w-48 rounded-2xl p-2">
          {more.map(({ href, label, Icon }) => (
            <DropdownMenuItem key={href} render={<Link href={href} />} className="gap-3 rounded-xl p-3">
              <Icon />{label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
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
        {eyebrow && <span className="text-xs font-medium text-muted-foreground">{eyebrow}</span>}
        <h1 className="display text-[26px] sm:text-[28px]">{title}</h1>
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
        <Skeleton className="h-12 w-full max-w-72" />
        <Skeleton className="h-80" />
      </main>
    </div>
  );
}
