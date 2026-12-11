"use client";

import {
  ArrowRight,
  BarChart3,
  Brain,
  Calculator,
  Check,
  Code2,
  Database,
  FolderKanban,
  GraduationCap,
  ListChecks,
  Loader2,
  MailCheck,
  MessageSquareText,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState, useSyncExternalStore } from "react";
import { TickArt } from "@/components/app/Mascot";
import { Button } from "@/components/ui/button";
import { PROJECT_TOTAL, TOTALS } from "@/lib/config";
import { daysBetween, deadline } from "@/lib/dates";
import { continueAsGuest } from "@/lib/guest";
import { TRACKS } from "@/lib/learn";
import { getSupabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/** Days until placements, worked out in the browser (the page itself is static). */
function useDaysLeft() {
  return useSyncExternalStore(
    () => () => {},
    () => Math.max(0, daysBetween(new Date(), deadline())),
    () => null,
  );
}

export function Landing() {
  const days = useDaysLeft();
  const router = useRouter();
  const guest = () => {
    continueAsGuest();
    // The server now sees the cookie and serves the app at "/" instead of this page.
    router.replace("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/welcome" className="flex items-center gap-2.5">
          <span className="display grid size-8 place-items-center rounded-[10px] bg-primary text-lg text-primary-foreground shadow-(--shadow-btn)">
            P
          </span>
          <span className="display text-[1.05rem] tracking-[-0.02em]">Placement Prep</span>
        </Link>
        <Button variant="outline" render={<Link href="/login" />} nativeButton={false}>
          Sign in
        </Button>
      </header>

      <main>
        <section className="mx-auto flex max-w-2xl flex-col items-center px-5 pt-6 pb-16 text-center sm:pt-10">
          <TileRow />

          <span className="mt-10 inline-flex items-center gap-2 rounded-full bg-card px-3.5 py-1.5 text-[13px] font-medium shadow-(--shadow-soft)">
            <span className="size-1.5 rounded-full bg-brand" />
            {days === null ? "Placement season 2027" : `${days} days to placements · 1 June 2027`}
          </span>

          <h1 className="display mt-6 text-[2.05rem] sm:text-[3.6rem]">
            Get placement-ready,
            <br />
            one day at a time.
          </h1>
          <p className="mt-5 max-w-lg text-[1.05rem] leading-relaxed text-muted-foreground">
            One daily checklist for DSA, aptitude, CS fundamentals and AI projects, paced to your placement date. Tick
            things off and always know if you&apos;re on track.
          </p>

          <SignInHero />

          <p className="mt-5 text-sm text-muted-foreground">
            Don&apos;t want an account?{" "}
            <button type="button" onClick={guest} className="font-medium text-foreground underline underline-offset-4 hover:no-underline">
              Use it without one
            </button>
          </p>

          <ul className="mt-7 flex flex-wrap justify-center gap-2.5">
            {["100% free", "Works offline", "Syncs phone ↔ laptop"].map((t) => (
              <li
                key={t}
                className="flex items-center gap-2 rounded-full bg-card/80 py-1.5 pr-3.5 pl-1.5 text-[13px] font-semibold shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]"
              >
                <span className="grid size-5 place-items-center rounded-full bg-success text-white">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </section>

        <Stats days={days} />

        <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
          <h2 className="display text-center text-[1.9rem] sm:text-[2.3rem]">Everything for the season, in one place.</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            Each part has its own page, so the plan stays simple while you work through it.
          </p>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Feature Icon={ListChecks} tint="var(--chart-1)" title="Today">
              Five things to do today: DSA problems, an aptitude topic, a CS topic, learning tasks and the next project step.
            </Feature>
            <Feature Icon={Code2} tint="var(--chart-1)" title="30-day DSA sprint">
              60 LeetCode problems in order, starting with Recursion, Bit Manipulation and Strings for CodeVita.
            </Feature>
            <Feature Icon={GraduationCap} tint="var(--chart-5)" title="8-week AI roadmap">
              Tool calling, embeddings, RAG, agents and MCP, or a 45-day plan with fine-tuning. Each day has free resources and a check that proves you got it.
            </Feature>
            <Feature Icon={FolderKanban} tint="var(--chart-4)" title="Three resume projects">
              An AI interview video coach, a notes assistant with RAG, and an MCP server, each split into milestones.
            </Feature>
            <Feature Icon={BarChart3} tint="var(--chart-3)" title="Pace tracking">
              See where you are against where you should be, with a streak, a chart and what to do more of this week.
            </Feature>
            <Feature Icon={MessageSquareText} tint="var(--chart-2)" title="Coach prompts">
              Six prompts filled in with your numbers. Paste one into Claude for a schedule, a tutor or a mock round.
            </Feature>
          </div>
        </section>

        <section className="mx-auto max-w-2xl px-5 pb-24 text-center">
          <div className="rounded-3xl bg-card px-6 py-12 shadow-(--shadow-card) sm:px-12">
            <TickArt className="mx-auto size-20" />
            <h2 className="display mt-5 text-[1.8rem] sm:text-[2.1rem]">
              {days === null ? "The countdown has started." : `${days} days. Make them count.`}
            </h2>
            <p className="mt-3 text-muted-foreground">Sign in once and your progress follows you to every device.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button size="lg" render={<Link href="/login" />} nativeButton={false}>
                Sign in <ArrowRight />
              </Button>
              <Button size="lg" variant="outline" onClick={guest}>
                Try it without an account
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 text-center text-xs text-muted-foreground">
        Placement Prep · Built for the 2027 campus placement season
      </footer>
    </div>
  );
}

/** A fanned row of app tiles with Tick in the middle, like a dock. */
function TileRow() {
  const tiles = [
    { Icon: Calculator, bg: "var(--chart-2)", far: true },
    { Icon: Code2, bg: "var(--chart-1)" },
    { Icon: Database, bg: "var(--chart-3)" },
    null,
    { Icon: GraduationCap, bg: "var(--chart-5)" },
    { Icon: FolderKanban, bg: "var(--chart-4)" },
    { Icon: Brain, bg: "#111111", far: true },
  ];
  return (
    <div className="flex items-end justify-center gap-2.5 sm:gap-3.5" aria-hidden>
      {tiles.map((t, i) => {
        const off = i - 3;
        if (!t)
          return (
            <span key={i} className="grid size-20 place-items-center rounded-[24px] bg-card shadow-(--shadow-card) sm:size-24">
              <TickArt className="size-14 sm:size-16" />
            </span>
          );
        return (
          <span
            key={i}
            className={cn(
              "grid place-items-center rounded-[14px] text-white shadow-[0_10px_24px_-10px_rgb(0_0_0/0.45),inset_0_1px_0_rgb(255_255_255/0.25)]",
              Math.abs(off) === 1 ? "size-14 sm:size-16" : "size-11 sm:size-13",
              t.far && "opacity-60 blur-[1.5px]",
              Math.abs(off) === 3 && "hidden sm:grid",
            )}
            style={{ background: t.bg, transform: `rotate(${off * 5}deg) translateY(${Math.abs(off) * 3}px)` }}
          >
            <t.Icon className={Math.abs(off) === 1 ? "size-7" : "size-5"} strokeWidth={2.2} />
          </span>
        );
      })}
    </div>
  );
}

/** Email box + black button: sends a magic sign-in link. */
function SignInHero() {
  const supabase = getSupabase();
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setPhase("sending");
    setError("");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });
    if (error) {
      setError(
        /rate limit/i.test(error.message)
          ? "Too many sign-in emails were sent recently. Wait about an hour, or use a link you already received."
          : error.message,
      );
      setPhase("idle");
    } else setPhase("sent");
  }

  if (!supabase)
    return (
      <Button size="lg" className="mt-9 h-14 w-full max-w-md text-base" render={<Link href="/" />} nativeButton={false}>
        Open the app <ArrowRight />
      </Button>
    );

  if (phase === "sent")
    return (
      <div className="mt-9 flex w-full max-w-md flex-col items-center gap-2 rounded-3xl bg-card px-6 py-6 shadow-(--shadow-card)">
        <MailCheck className="size-8 text-success" />
        <p className="font-medium">Check your email</p>
        <p className="text-sm text-muted-foreground">
          We sent a sign-in link to <span className="font-medium text-foreground">{email}</span>. Open it on this device. You&apos;ll
          stay signed in after that.
        </p>
        <button type="button" onClick={() => setPhase("idle")} className="mt-1 text-sm underline underline-offset-4">
          Use a different email
        </button>
      </div>
    );

  return (
    <form onSubmit={send} className="mt-9 flex w-full max-w-md flex-col gap-3">
      <label htmlFor="hero-email" className="sr-only">
        Your email
      </label>
      <input
        id="hero-email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@college.edu"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="h-14 w-full rounded-full bg-card px-6 text-base shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(17_17_17/0.05),0_20px_44px_-24px_rgb(20_30_60/0.34)] outline-none placeholder:text-muted-foreground/70 focus:shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_0_0_5px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)]"
      />
      <Button type="submit" size="lg" className="h-14 w-full text-base" disabled={phase === "sending"}>
        {phase === "sending" && <Loader2 className="animate-spin" />}
        Start tracking free
      </Button>
      <p className="text-sm text-muted-foreground">No password. We email you a link that signs you in.</p>
      {error && <p className="rounded-2xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</p>}
    </form>
  );
}

function Stats({ days }: { days: number | null }) {
  const items = [
    { Icon: GraduationCap, tint: "var(--chart-5)", value: `${TRACKS.roadmap.blocks.length}`, label: "weeks of AI learning: RAG, agents, MCP" },
    { Icon: Code2, tint: "var(--chart-1)", value: `${TOTALS.coding}`, label: "DSA problems in a 30-day sprint" },
    { Icon: FolderKanban, tint: "var(--chart-4)", value: `${PROJECT_TOTAL}`, label: "milestones across 3 AI projects" },
    { Icon: ListChecks, tint: "var(--chart-3)", value: days === null ? "–" : `${days}`, label: "days left until placements" },
  ];
  return (
    <section className="mx-auto max-w-5xl px-5 sm:px-8">
      <div className="grid grid-cols-2 border-y lg:grid-cols-4">
        {items.map((s, i) => (
          <div
            key={s.label}
            className={cn(
              "flex flex-col items-center px-3 py-8 text-center",
              i % 2 === 1 && "border-l",
              i >= 2 && "border-t lg:border-t-0",
              i === 2 && "lg:border-l",
            )}
          >
            <span className="grid size-11 place-items-center rounded-xl bg-card shadow-(--shadow-soft)" style={{ color: s.tint }}>
              <s.Icon className="size-5" />
            </span>
            <span className="display mt-4 text-[2.3rem]">{s.value}</span>
            <span className="mt-1 max-w-[12rem] text-sm text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Feature({ Icon, tint, title, children }: { Icon: typeof Code2; tint: string; title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-card p-6 shadow-(--shadow-card)">
      <span className="grid size-10 place-items-center rounded-xl text-white" style={{ background: tint }}>
        <Icon className="size-5" />
      </span>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}
