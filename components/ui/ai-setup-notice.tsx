import { ExternalLink, Unplug } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Clear setup state shown wherever an AI feature is not yet connected.
 * It never pretends that an AI response was generated.
 */
export function AiSetupNotice({
  feature = "AI features",
  compact = false,
  className,
}: {
  feature?: string;
  compact?: boolean;
  className?: string;
}) {
  if (compact) {
    return (
      <div
        className={cn(
          "flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[13px] leading-snug text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200",
          className,
        )}
      >
        <Unplug className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-medium">AI is not connected.</span> Add{" "}
          <code className="rounded bg-black/5 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">OPENROUTER_API_KEY</code>{" "}
          to <code className="rounded bg-black/5 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">.env.local</code>{" "}
          and restart the server to enable {feature}.
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-xl border border-dashed border-amber-300/80 bg-amber-50/60 px-5 py-6 dark:border-amber-500/25 dark:bg-amber-500/5",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-100/70 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300">
          <Unplug className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">Connect an AI provider to use {feature}</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            AI runs only through secure server-side API routes. Your key never reaches the browser.
            Add the provider key to <code className="rounded bg-black/5 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">.env.local</code>{" "}
            and restart the server:
          </p>
          <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-surface px-3 py-2.5 font-mono text-[12px] leading-relaxed text-foreground rev-scroll">
{`OPENROUTER_API_KEY=your_key_here
OPENROUTER_MODEL=openrouter/auto`}
          </pre>
          <p className="mt-3 text-[12px] leading-snug text-muted">
            Until then, this workspace stays in setup mode. No placeholder answers are generated.
          </p>
          <a
            href="https://openrouter.ai/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent underline-offset-4 hover:underline"
          >
            Get an OpenRouter key
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
