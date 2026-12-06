"use client";

import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { getSupabase } from "@/lib/supabase/client";
import { continueAsGuest } from "@/lib/guest";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

type Phase = "idle" | "sending" | "sent";

export function LoginForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState(
    params.get("error") === "link" ? "That sign-in link has expired or was already used. Send a new one." : "",
  );
  const supabase = getSupabase();
  // Show the Google button only if Google is switched on in the Supabase project.
  const [googleOn, setGoogleOn] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })
      .then((r) => r.json())
      .then((s: { external?: { google?: boolean } }) => setGoogleOn(Boolean(s.external?.google)))
      .catch(() => setGoogleOn(false));
  }, [supabase]);
  const callback = () => `${location.origin}/auth/callback`;

  async function sendLink(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setPhase("sending");
    setError("");
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: callback() } });
    if (error) {
      setError(
        /rate limit/i.test(error.message)
          ? "Too many sign-in emails were sent recently. Wait about an hour and try again, or use a link you already received."
          : error.message,
      );
      setPhase("idle");
    } else setPhase("sent");
  }

  async function google() {
    if (!supabase) return;
    setError("");
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback() } });
    if (error) setError(error.message);
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="flex items-center gap-2.5 self-center">
        <span className="display grid size-9 place-items-center rounded-xl bg-primary text-xl text-primary-foreground shadow-(--shadow-btn)">P</span>
        <span className="display text-xl tracking-[-0.02em]">Placement Prep</span>
      </div>

      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{phase === "sent" ? "Check your email" : "Sign in"}</CardTitle>
          <CardDescription>
            {phase === "sent" ? (
              <>
                We sent a sign-in link to <span className="font-medium text-foreground">{email}</span>.
              </>
            ) : (
              "Keep your progress in sync across your devices."
            )}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!supabase ? (
            <SetupNote />
          ) : phase === "sent" ? (
            <div className="flex flex-col items-center gap-4 py-2 text-center">
              <MailCheck className="size-10 text-success" />
              <p className="text-sm text-muted-foreground">Open the link on this device. It works once and expires after an hour.</p>
              <Button variant="outline" className="w-full" onClick={() => setPhase("idle")}>
                Use a different email
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {googleOn && (
                <>
                  <Button variant="outline" className="h-9 w-full" onClick={google}>
                    <GoogleMark /> Continue with Google
                  </Button>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <Separator className="flex-1" /> or <Separator className="flex-1" />
                  </div>
                </>
              )}
              <form onSubmit={sendLink} className="flex flex-col gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <Button type="submit" className="h-9 w-full" disabled={phase === "sending"}>
                  {phase === "sending" && <Loader2 className="animate-spin" />}
                  Send sign-in link
                </Button>
              </form>
            </div>
          )}
          {error && (
            <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          )}
        </CardContent>

        <CardFooter className="justify-center border-t">
          <Link href="/" onClick={continueAsGuest} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Continue without an account
          </Link>
        </CardFooter>
      </Card>

      <p className="text-center text-xs text-muted-foreground">No password needed. We only use your email to sign you in.</p>
    </div>
  );
}

function SetupNote() {
  return (
    <div className="rounded-xl border border-dashed border-input bg-muted/50 p-4 text-sm">
      <p className="mb-2 font-medium">Supabase isn&apos;t connected yet</p>
      <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
        <li>Create a project at supabase.com.</li>
        <li>
          Run <code className="text-foreground">supabase/migrations/001_prep_state.sql</code> in its SQL Editor.
        </li>
        <li>
          Put the project URL and publishable key in <code className="text-foreground">.env.local</code>.
        </li>
        <li>Restart the dev server.</li>
      </ol>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
