import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "soft" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm";

const BASE =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-all duration-200 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "rev-sheen bg-accent font-semibold text-accent-foreground shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_10px_30px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)] hover:bg-accent-hover hover:shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_14px_36px_-10px_color-mix(in_srgb,var(--accent)_80%,transparent)]",
  secondary:
    "border border-border-strong/70 bg-surface/70 text-foreground backdrop-blur-md hover:border-accent/45 hover:bg-surface-2 hover:text-foreground",
  ghost: "text-muted hover:bg-surface-2 hover:text-foreground",
  soft: "border border-accent/25 bg-accent-soft text-accent hover:border-accent/45 hover:bg-accent/15",
  danger:
    "bg-rose-500 font-semibold text-white hover:bg-rose-400 dark:bg-rose-500/90 dark:hover:bg-rose-400",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-8 rounded-lg px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-[15px]",
  icon: "h-9 w-9",
  "icon-sm": "h-8 w-8 rounded-lg",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", type = "button", ...props },
  ref,
) {
  return <button ref={ref} type={type} className={buttonStyles({ variant, size, className })} {...props} />;
});
