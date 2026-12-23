import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-muted rev-shadow">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Page not found</p>
        <h1 className="mt-2 font-display text-4xl leading-tight tracking-tight text-foreground">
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
