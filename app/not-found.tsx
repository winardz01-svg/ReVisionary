import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { LogoMark } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <div className="rev-ambient relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16">
      <div className="rev-card relative w-full max-w-md rounded-2xl p-8 text-center">
        <div className="flex justify-center">
          <LogoMark className="h-11 w-11 rounded-2xl" />
        </div>
        <div className="mx-auto mt-5 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface-2/60 text-muted">
          <Compass className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">Page not found</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight tracking-tight text-foreground">
          This page is not on the map.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The link may be old, or the page may have moved. Go back to your workspace and try again.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link href="/dashboard" className={buttonStyles({ variant: "primary" })}>
            Open dashboard
          </Link>
          <Link href="/" className={buttonStyles({ variant: "secondary" })}>
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
