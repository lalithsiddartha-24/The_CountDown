"use client";

import { useSyncExternalStore } from "react";

/**
 * A shared ticking clock. Returns null on the server and during hydration,
 * so "now" is never baked into prerendered HTML.
 */
function createClock(intervalMs: number) {
  let value: number | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  const listeners = new Set<() => void>();

  return {
    subscribe(cb: () => void) {
      listeners.add(cb);
      if (listeners.size === 1) {
        value = Date.now();
        timer = setInterval(() => {
          value = Date.now();
          listeners.forEach((l) => l());
        }, intervalMs);
      }
      return () => {
        listeners.delete(cb);
        if (!listeners.size) {
          clearInterval(timer);
          value = null;
        }
      };
    },
    getSnapshot() {
      if (value === null) value = Date.now();
      return value;
    },
  };
}

const secondClock = createClock(1000);
const minuteClock = createClock(30_000);

export const useNowSeconds = () =>
  useSyncExternalStore(secondClock.subscribe, secondClock.getSnapshot, () => null);

export const useNowMinutes = () =>
  useSyncExternalStore(minuteClock.subscribe, minuteClock.getSnapshot, () => null);
