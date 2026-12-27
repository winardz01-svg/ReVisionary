"use client";

import { cn } from "@/lib/utils";
import type { CSSProperties, ReactNode } from "react";

/**
 * Scroll reveal driven by CSS `animation-timeline: view()`.
 *
 * Content is visible by default. Only its position moves as it enters the
 * viewport, so text is never hidden at rest, by JavaScript, or when the
 * browser does not support scroll-driven animations. Reduced-motion users
 * see the final layout with no motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const style = delay
    ? ({ "--reveal-offset": `${Math.min(delay, 240)}ms` } as CSSProperties)
    : undefined;
  return (
    <div className={cn("rev-reveal", className)} style={style}>
      {children}
    </div>
  );
}
