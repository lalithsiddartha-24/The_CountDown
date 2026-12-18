import { DEADLINE } from "./config";

const pad = (n: number) => String(n).padStart(2, "0");

/** "2026-12-05" from a local date (never toISOString, which is UTC). */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Parse "2026-12-05" as a local date. */
export const parseKey = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Whole days from a to b (b later → positive). */
export const daysBetween = (a: Date, b: Date) =>
  Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 864e5);

export const addDays = (d: Date, n: number) => {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
};

export const deadline = () =>
  new Date(DEADLINE.year, DEADLINE.month - 1, DEADLINE.day);

export const longDate = (d: Date) =>
  d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const shortDate = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** Full 24-hour periods remaining until local midnight on placement day. */
export function countdownParts(now: number) {
  const remaining = Math.max(0, Math.ceil((deadline().getTime() - now) / 1000));
  return [
    Math.floor(remaining / 86400),
    Math.floor(remaining / 3600) % 24,
    Math.floor(remaining / 60) % 60,
    remaining % 60,
  ];
}
