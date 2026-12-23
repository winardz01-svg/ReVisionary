// Server-side AI provider adapter. Never import this file from client components.

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "openrouter/auto";

export type AiErrorCode = "not_configured" | "request_failed" | "invalid_response" | "timeout";

export class AiError extends Error {
  code: AiErrorCode;
  status: number;

  constructor(code: AiErrorCode, message: string, status = 500) {
    super(message);
    this.name = "AiError";
    this.code = code;
    this.status = status;
  }
}

export interface AiStatusResponse {
  configured: boolean;
  provider: "openrouter";
  model: string;
}

export function getAiStatus(): AiStatusResponse {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  const model = process.env.OPENROUTER_MODEL?.trim() || DEFAULT_MODEL;
  return { configured: Boolean(key), provider: "openrouter", model };
}

export interface ProviderMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatCompletionInput {
  messages: ProviderMessage[];
  temperature?: number;
  json?: boolean;
}

export async function createChatCompletion({
  messages,
  temperature = 0.4,
  json = false,
}: ChatCompletionInput): Promise<{ content: string; model: string }> {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key) {
    throw new AiError(
      "not_configured",
      "No AI provider is connected. Add OPENROUTER_API_KEY to .env.local and restart the server.",
      503,
    );
  }

  const model = process.env.OPENROUTER_MODEL?.trim() || DEFAULT_MODEL;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const response = await fetch(OPENROUTER_ENDPOINT, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000",
        "X-Title": "Revisionary",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        ...(json ? { response_format: { type: "json_object" } } : {}),
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      const hint = response.status === 401 ? "Check your OPENROUTER_API_KEY." : detail.slice(0, 180);
      throw new AiError("request_failed", `The AI provider returned an error (${response.status}). ${hint}`.trim(), 502);
    }

    const data = (await response.json()) as {
      model?: string;
      choices?: { message?: { content?: string | null } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content || typeof content !== "string") {
      throw new AiError("invalid_response", "The AI provider returned an empty response.", 502);
    }
    return { content, model: data.model ?? model };
  } catch (error) {
    if (error instanceof AiError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new AiError("timeout", "The AI provider took too long to respond. Try again.", 504);
    }
    throw new AiError("request_failed", "Could not reach the AI provider. Try again.", 502);
  } finally {
    clearTimeout(timeout);
  }
}
