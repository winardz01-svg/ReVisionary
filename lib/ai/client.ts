"use client";

import { useEffect, useState } from "react";
import type { AiStatus, AiTaskPayload } from "./types";

export type AiCallResult<T> =
  | { ok: true; result: T; model?: string }
  | { ok: false; error: string; message: string };

const DEFAULT_STATUS: AiStatus = { configured: false, provider: "openrouter", model: "openrouter/auto" };

async function parseError(res: Response): Promise<{ error: string; message: string }> {
  try {
    const data = (await res.json()) as { error?: string; message?: string };
    return {
      error: data.error ?? "request_failed",
      message: data.message ?? "The request failed. Try again.",
    };
  } catch {
    return { error: "request_failed", message: "The request failed. Try again." };
  }
}

export async function fetchAiStatus(): Promise<AiStatus> {
  try {
    const res = await fetch("/api/ai/status", { cache: "no-store" });
    if (!res.ok) return DEFAULT_STATUS;
    const data = (await res.json()) as Partial<AiStatus>;
    return {
      configured: Boolean(data.configured),
      provider: "openrouter",
      model: data.model || DEFAULT_STATUS.model,
    };
  } catch {
    return DEFAULT_STATUS;
  }
}

export function useAiStatus() {
  const [status, setStatus] = useState<AiStatus | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetchAiStatus().then((s) => {
      if (!cancelled) setStatus(s);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return { status, loading: status === null };
}

export async function callAiTask<T>(payload: AiTaskPayload): Promise<AiCallResult<T>> {
  try {
    const res = await fetch("/api/ai/task", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { ok: boolean; result?: T; model?: string };
      if (data.ok && data.result !== undefined) return { ok: true, result: data.result, model: data.model };
      return { ok: false, error: "invalid_response", message: "The AI returned an unexpected response." };
    }
    return { ok: false, ...(await parseError(res)) };
  } catch {
    return { ok: false, error: "network_error", message: "Could not reach the server. Check your connection." };
  }
}

export async function callAiChat(payload: {
  messages: { role: "user" | "assistant"; content: string }[];
  subject?: string;
  topic?: string;
}): Promise<AiCallResult<string>> {
  try {
    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { ok: boolean; content?: string; model?: string };
      if (data.ok && typeof data.content === "string") return { ok: true, result: data.content, model: data.model };
      return { ok: false, error: "invalid_response", message: "The AI returned an unexpected response." };
    }
    return { ok: false, ...(await parseError(res)) };
  } catch {
    return { ok: false, error: "network_error", message: "Could not reach the server. Check your connection." };
  }
}
