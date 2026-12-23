import { NextResponse } from "next/server";
import { createChatCompletion } from "@/lib/ai/provider";
import { buildChatMessages } from "@/lib/ai/prompts";
import { aiErrorResponse, invalidRequest } from "@/lib/ai/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidRequest("The request body is not valid JSON.");
  }

  const payload = (body ?? {}) as {
    messages?: { role?: unknown; content?: unknown }[];
    subject?: unknown;
    topic?: unknown;
  };

  if (!Array.isArray(payload.messages) || payload.messages.length === 0) {
    return invalidRequest("No messages were provided.");
  }

  const messages = payload.messages
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0,
    )
    .slice(-16)
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: String(m.content).slice(0, 6000),
    }));

  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return invalidRequest("The last message must be a student question.");
  }

  try {
    const { content, model } = await createChatCompletion({
      messages: buildChatMessages({
        messages,
        subject: typeof payload.subject === "string" ? payload.subject.slice(0, 120) : undefined,
        topic: typeof payload.topic === "string" ? payload.topic.slice(0, 160) : undefined,
      }),
      temperature: 0.5,
      json: false,
    });
    return NextResponse.json({ ok: true, content, model });
  } catch (error) {
    return aiErrorResponse(error);
  }
}
