import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { GUEST_COOKIE } from "@/lib/guest";

/**
 * Runs on every page request:
 * - refreshes an expiring Supabase session and writes the new cookies;
 * - signed-in visitors always land in the app (never the landing or login page);
 * - first-time visitors who aren't signed in see the landing page at "/".
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;
  const guest = request.cookies.has(GUEST_COOKIE);

  // If Supabase falls back to the Site URL, the sign-in code lands on "/?code=…".
  // Send it to the callback so the session still gets created.
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const to = new URL("/auth/callback", request.url);
    to.searchParams.set("code", code);
    if (path !== "/") to.searchParams.set("next", path);
    return NextResponse.redirect(to);
  }

  let response = NextResponse.next({ request });
  let signedIn = false;

  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet, headers) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
        },
      },
    });
    // Don't put code between createServerClient and this call: it's what triggers the refresh.
    const { data } = await supabase.auth.getClaims();
    signedIn = Boolean(data?.claims?.sub);
  }

  /** Redirect or rewrite, keeping any refreshed session cookies. */
  const withCookies = (next: NextResponse) => {
    response.cookies.getAll().forEach((c) => next.cookies.set(c));
    return next;
  };

  if (signedIn && (path === "/welcome" || path === "/login")) {
    return withCookies(NextResponse.redirect(new URL("/", request.url)));
  }
  if (!signedIn && !guest && path === "/") {
    return withCookies(NextResponse.rewrite(new URL("/welcome", request.url)));
  }
  return response;
}

export const config = {
  // Skip static files, images and the auth callback.
  matcher: ["/((?!_next/static|_next/image|auth/callback|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
