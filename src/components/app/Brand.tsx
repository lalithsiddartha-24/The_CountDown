import Link from "next/link";

/** Shared mark for the dashboard, sign-in and welcome screens. */
export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex shrink-0 items-center gap-2.5">
      <svg viewBox="0 0 36 36" className="size-7" aria-hidden>
        <rect width="36" height="36" rx="10" fill="#365ff1" className="dark:fill-brand" />
        <path fill="white" className="dark:fill-primary-foreground" d="M4 25 14 9l3 5-7 11zm9 0L23 9l9 16h-6l-3-6-4 6z" />
      </svg>
      <span className="display text-base">Placement Prep</span>
    </Link>
  );
}
