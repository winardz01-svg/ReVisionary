/**
 * Statistic display. Renders the real value immediately so the number is
 * always correct at rest, with no JavaScript gating. Motion comes from the
 * surrounding scroll reveal.
 */
export function CountUp({
  value,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  return (
    <span className={className}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}
