import { cn } from "@/lib/utils";

export interface ProgressBarProps {
  value: number;
  className?: string;
  indicatorClassName?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}

const SIZES = {
  sm: "h-1.5",
  md: "h-2",
  lg: "h-2.5",
};

export function ProgressBar({ value, className, indicatorClassName, size = "md", label }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cn("w-full overflow-hidden rounded-full bg-surface-3/80", SIZES[size], className)}
    >
      <div
        className={cn(
          "h-full rounded-full bg-accent shadow-[0_0_12px_-2px_var(--accent)] transition-[width] duration-700 ease-out",
          indicatorClassName,
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
