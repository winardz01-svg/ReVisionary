import { NextResponse } from "next/server";
import { AiError } from "./provider";

export function aiErrorResponse(error: unknown): NextResponse {
  if (error instanceof AiError) {
    return NextResponse.json(
      { ok: false, error: error.code, message: error.message },
      { status: error.status },
    );
  }
  return NextResponse.json(
    { ok: false, error: "request_failed", message: "Something went wrong while contacting the AI service." },
    { status: 500 },
  );
}

export function invalidRequest(message: string): NextResponse {
  return NextResponse.json({ ok: false, error: "invalid_request", message }, { status: 400 });
}
