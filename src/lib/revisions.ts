import { addDays, dayKey, parseKey } from "./dates";
import type { DsaState, LearnState } from "./types";

export type ReviewSection = "dsa" | "learn";
type Progress = DsaState | LearnState;

function historyFor(progress: Progress, key: string): string[] {
  const saved = progress.reviews?.[key];
  if (!saved) return [];
  if (Array.isArray(saved)) return saved;
  return saved.second ? [saved.first, saved.second] : [saved.first];
}

// Count local calendar days from the most recent actual review, including late ones.
export function nextReview(progress: Progress, key: string) {
  const solved = progress.done[key];
  if (!solved) return null;
  const history = historyFor(progress, key);
  const gap = history.length % 2 === 0 ? 3 : 10;
  const due = dayKey(addDays(parseKey(history.at(-1) ?? solved), gap));
  return { due, round: history.length + 1 };
}

export function reviewQueue(progress: Progress, now: Date) {
  const today = dayKey(now);
  const keys = Object.keys(progress.done);
  const queue = keys
    .flatMap((key) => {
      const review = nextReview(progress, key);
      return review ? [{ key, ...review }] : [];
    })
    .sort((a, b) => a.due.localeCompare(b.due));
  return {
    due: queue.filter((item) => item.due <= today),
    upcoming: queue.filter((item) => item.due > today),
    reviewed: keys.filter((key) => historyFor(progress, key).at(-1) === today),
  };
}

export function recordReview(progress: Progress, key: string, now: Date, undo = false) {
  const today = dayKey(now);
  const history = historyFor(progress, key);
  if (undo) {
    if (!progress.reviews || history.at(-1) !== today) return;
    if (history.length === 1) delete progress.reviews[key];
    else progress.reviews[key] = history.slice(0, -1);
    return;
  }
  const next = nextReview(progress, key);
  if (!next || next.due > today) return;
  (progress.reviews ??= {})[key] = [...history, today];
}
