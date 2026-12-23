import { cn } from "@/lib/utils";

export function MasteryRing({
  value,
  size = 116,
  stroke = 9,
  label,
  sublabel,
  className,
}: {
  value: number | null;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
  className?: string;
}) {
  const pct = value === null ? 0 : Math.min(100, Math.max(0, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct / 100);
  const colorClass = value === null ? "text-border-strong" : value < 50 ? "text-amber-500" : "text-accent";

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            className="stroke-border/70"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={cn("stroke-current transition-[stroke-dashoffset] duration-700 ease-out", colorClass)}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[26px] font-semibold leading-none tabular-nums text-foreground">
            {value === null ? "—" : `${Math.round(pct)}%`}
          </span>
          {label ? <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.1em] text-muted">{label}</span> : null}
        </div>
      </div>
      {sublabel ? <p className="mt-2 max-w-[150px] text-center text-[12px] leading-snug text-muted">{sublabel}</p> : null}
    </div>
  );
}

export interface BarDatum {
  label: string;
  value: number;
  highlight?: boolean;
  title?: string;
}

export function BarChart({
  data,
  height = 120,
  unit = "m",
  className,
}: {
  data: BarDatum[];
  height?: number;
  unit?: string;
  className?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className={className}>
      <div className="flex items-end gap-1.5 pt-6" style={{ height: height + 24 }}>
        {data.map((d, index) => {
          const pct = max > 0 ? (d.value / max) * 100 : 0;
          return (
            <div key={`${d.label}-${index}`} className="group relative flex h-full flex-1 flex-col justify-end">
              <div className="relative flex h-full w-full items-end">
                <div
                  title={`${d.title ?? d.label}: ${d.value}${unit}`}
                  className={cn(
                    "w-full rounded-t-md transition-[height,background-color,box-shadow] duration-500 ease-out",
                    d.value === 0
                      ? "bg-border/60"
                      : d.highlight
                        ? "bg-[linear-gradient(180deg,var(--accent),color-mix(in_srgb,var(--iris)_75%,var(--accent)))] shadow-[0_0_18px_-4px_var(--accent)]"
                        : "bg-accent/30 group-hover:bg-accent/55",
                  )}
                  style={{ height: `${Math.max(d.value > 0 ? 6 : 2, pct)}%` }}
                />
                {d.value > 0 ? (
                  <span className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -translate-y-5 whitespace-nowrap rounded bg-foreground px-1.5 py-0.5 text-[10px] font-medium text-background opacity-0 transition-opacity group-hover:opacity-100">
                    {d.value}
                    {unit}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-1.5">
        {data.map((d, index) => (
          <span
            key={`${d.label}-label-${index}`}
            className={cn(
              "flex-1 text-center text-[10px] leading-none",
              d.highlight ? "font-semibold text-foreground" : "text-muted",
            )}
          >
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}
