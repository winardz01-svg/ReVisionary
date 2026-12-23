import { cn } from "@/lib/utils";

/**
 * Revisionary brand mark: a luminous orbital symbol on a cyan-to-indigo tile.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(140deg,#67e8f9_0%,#22d3ee_42%,#6366f1_115%)] text-[#04121c] shadow-[0_0_26px_-6px_rgba(34,211,238,0.65),inset_0_1px_0_rgba(255,255,255,0.5)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
        <ellipse cx="12" cy="12" rx="9.2" ry="4" transform="rotate(-32 12 12)" />
        <ellipse cx="12" cy="12" rx="9.2" ry="4" transform="rotate(32 12 12)" />
        <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}

export function Logo({
  className,
  markClassName,
  subtitle,
  compact = false,
}: {
  className?: string;
  markClassName?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={markClassName} />
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[19px] font-semibold tracking-tight text-foreground">Revisionary</span>
          {subtitle ? (
            <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-muted">{subtitle}</span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
