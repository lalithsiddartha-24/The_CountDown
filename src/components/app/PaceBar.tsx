import { cn } from "@/lib/utils";

/** Thin progress bar with a tick where the pace says you should be today. */
export function PaceBar({
  value,
  pace,
  color,
  className,
}: {
  /** 0–1 done. */
  value: number;
  /** 0–1 expected by today. */
  pace?: number;
  color: string;
  className?: string;
}) {
  const v = Math.min(1, Math.max(0, value)) * 100;
  const p = pace === undefined ? undefined : Math.min(1, Math.max(0, pace)) * 100;
  return (
    <div className={cn("relative h-1.5 w-full rounded-full bg-border", className)}>
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${v}%`, background: color }} />
      {p !== undefined && (
        <div
          className="absolute -top-1 -bottom-1 w-[2px] -translate-x-1/2 rounded-full bg-foreground/70"
          style={{ left: `${p}%` }}
          title="Where the pace says you should be today"
        />
      )}
    </div>
  );
}
