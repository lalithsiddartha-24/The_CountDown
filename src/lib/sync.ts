"use client";

import type { User } from "@supabase/supabase-js";
import { useEffect } from "react";
import { create } from "zustand";
import { usePrep } from "@/store/usePrep";
import { getSupabase } from "./supabase/client";
import type { PrepData } from "./types";

export type SyncStatus =
  | "off" // Supabase keys not set
  | "signed-out"
  | "loading"
  | "synced"
  | "saving"
  | "offline"
  | "error";

type SyncState = { status: SyncStatus; user: User | null; error?: string };
export const useSync = create<SyncState>(() => ({ status: "loading", user: null }));
const setSync = (s: Partial<SyncState>) => useSync.setState(s);

/** A random id for this browser, so it can ignore realtime echoes of its own writes. */
function deviceId() {
  try {
    let id = localStorage.getItem("prep-device");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("prep-device", id);
    }
    return id;
  } catch {
    return "unknown";
  }
}

const stamp = (d?: PrepData | null) => d?.updatedAt ?? 0;

/**
 * Keeps the local store and the user's `prep_state` row in step:
 * pull on sign-in (newer copy wins), push edits after a short pause,
 * and apply live changes from other devices.
 * Call once, from the top-level component.
 */
export function useCloudSync() {
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setSync({ status: "off", user: null });
      return;
    }

    const me = deviceId();
    // Set on cleanup, so async work started before it (React runs effects twice in dev) stops.
    let disposed = false;
    let user: User | null = null;
    let known = false; // whether we've heard the sign-in state at least once
    let applyingRemote = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let inFlight: Promise<void> | null = null;
    let pending = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function push() {
      if (!user) return;
      if (inFlight) {
        pending = true; // one write at a time; send the latest again when this one lands
        return;
      }
      const data = usePrep.getState().data;
      if (data.sample) return; // never upload the sample numbers
      if (!navigator.onLine) return setSync({ status: "offline" });
      setSync({ status: "saving" });
      inFlight = (async () => {
        const { error } = await supabase!
          .from("prep_state")
          .upsert({ user_id: user!.id, data, device_id: me, updated_at: new Date().toISOString() });
        setSync(error ? { status: "error", error: error.message } : { status: "synced", error: undefined });
      })();
      await inFlight;
      inFlight = null;
      if (pending) {
        pending = false;
        void push();
      }
    }

    function applyRemote(d: PrepData) {
      applyingRemote = true;
      usePrep.getState().replaceData(d);
      applyingRemote = false;
    }

    /** First contact after sign-in: whichever copy was edited last wins. */
    async function pull() {
      if (!user) return;
      setSync({ status: "loading" });
      const { data: row, error } = await supabase!
        .from("prep_state")
        .select("data")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) return setSync({ status: "error", error: error.message });

      const local = usePrep.getState().data;
      const remote = row?.data as PrepData | undefined;
      if (remote && (local.sample || stamp(remote) >= stamp(local))) {
        applyRemote(remote);
        setSync({ status: "synced" });
      } else if (!local.sample) {
        await push();
      } else {
        setSync({ status: "synced" });
      }
    }

    function listen() {
      if (!user || disposed) return;
      // A unique name per mount: reusing a name returns an already-subscribed channel.
      channel = supabase!
        .channel(`prep-${user.id}-${crypto.randomUUID().slice(0, 8)}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "prep_state", filter: `user_id=eq.${user.id}` },
          (payload) => {
            const row = payload.new as { data?: PrepData; device_id?: string };
            if (!row?.data || row.device_id === me) return;
            if (stamp(row.data) > stamp(usePrep.getState().data)) applyRemote(row.data);
          },
        )
        .subscribe();
    }

    async function onUser(next: User | null) {
      if (disposed || (known && next?.id === user?.id)) return;
      known = true;
      user = next;
      if (channel) void supabase!.removeChannel(channel);
      channel = null;
      setSync({ user });
      if (!user) return setSync({ status: "signed-out" });
      await pull();
      if (!disposed) listen();
    }

    // Who's signed in now, and later changes (sign in / out in another tab, token refresh).
    void supabase.auth.getUser().then(({ data }) => onUser(data.user));
    const { data: auth } = supabase.auth.onAuthStateChange((_e, session) => {
      // Defer: Supabase asks not to await its own calls inside this callback.
      setTimeout(() => void onUser(session?.user ?? null), 0);
    });

    // Push local edits after a 1.2 s pause in typing or clicking.
    const unsub = usePrep.subscribe((s, prev) => {
      if (applyingRemote || s.data === prev.data || !user) return;
      clearTimeout(timer);
      timer = setTimeout(() => void push(), 1200);
    });

    const flush = () => {
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
        void push();
      }
    };
    const onHide = () => document.visibilityState === "hidden" && flush();
    const onOnline = () => void push();
    const onOffline = () => user && setSync({ status: "offline" });
    document.addEventListener("visibilitychange", onHide);
    addEventListener("online", onOnline);
    addEventListener("offline", onOffline);

    return () => {
      disposed = true;
      flush();
      unsub();
      auth.subscription.unsubscribe();
      if (channel) void supabase.removeChannel(channel);
      document.removeEventListener("visibilitychange", onHide);
      removeEventListener("online", onOnline);
      removeEventListener("offline", onOffline);
    };
  }, []);
}

export async function signOut() {
  await getSupabase()?.auth.signOut();
}
