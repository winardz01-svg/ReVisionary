"use client";

import {
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";

export function useClickOutside<T extends HTMLElement>(
  handler: () => void,
  active = true,
): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    if (!active) return;
    const onPointer = (event: MouseEvent | TouchEvent) => {
      const el = ref.current;
      if (el && !el.contains(event.target as Node)) handler();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") handler();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [handler, active]);
  return ref;
}

export interface DropdownPanelProps extends HTMLAttributes<HTMLDivElement> {
  align?: "left" | "right";
}

export function DropdownPanel({ className, align = "right", ...props }: DropdownPanelProps) {
  return (
    <div
      className={cn(
        "absolute top-full z-50 mt-2 origin-top rounded-xl border border-border bg-surface p-1.5 rev-shadow-lg animate-scale-in",
        align === "right" ? "right-0" : "left-0",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownItem({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface-2 cursor-pointer focus-visible:outline-none focus-visible:bg-surface-2 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
