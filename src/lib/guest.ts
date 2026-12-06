/** Set by "Continue without an account", so guests skip the landing page at "/". */
export const GUEST_COOKIE = "prep-guest";

/** Remember for a year that this browser chose to use the app without an account. */
export function continueAsGuest() {
  document.cookie = `${GUEST_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}
