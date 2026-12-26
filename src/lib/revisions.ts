import { addDays, dayKey, parseKey } from "./dates";
import type { DsaState, LearnState } from "./types";

export type ReviewSection = "dsa" | "learn";
type Progress = DsaState | LearnState;

// Local calendar days. A late review shifts the next date, never the original solve.
export function nextReview(progress: Progress, key: string) {
  const solved = progress.done[key];
  const review = progress.reviews?.[key];
  if (!solved || review?.second) return null;
  const due = dayKey(addDays(parseKey(review?.first ?? solved), review ? 10 : 3));
  return { due, round: review ? 2 : 1 };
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
    reviewed: keys.filter((key) => {
      const review = progress.reviews?.[key];
      return (review?.second ?? review?.first) === today;
    }),
  };
}

export function recordReview(progress: Progress, key: string, now: Date, undo = false) {
  const today = dayKey(now);
  const review = progress.reviews?.[key];
  if (undo) {
    if (review?.second === today) delete review.second;
    else if (review?.first === today && !review.second) delete progress.reviews?.[key];
    return;
  }
  const next = nextReview(progress, key);
  if (!next || next.due > today) return;
  if (review) review.second = today;
  else (progress.reviews ??= {})[key] = { first: today };
}
