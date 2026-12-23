import { NextResponse } from "next/server";
import { createChatCompletion } from "@/lib/ai/provider";
import { buildTaskPrompt, parseJsonFromModel } from "@/lib/ai/prompts";
import { aiErrorResponse, invalidRequest } from "@/lib/ai/http";
import {
  asNumber,
  asRecord,
  asString,
  normalizeAnalogy,
  normalizeCouncil,
  normalizeDiagnosis,
  normalizeFeedback,
  normalizeMindMap,
  normalizeQuiz,
  normalizeSummary,
} from "@/lib/ai/normalize";
import type { AiTaskPayload } from "@/lib/ai/types";

export const dynamic = "force-dynamic";

function invalidResponse(message = "The AI returned a response in an unexpected format. Try again.") {
  return NextResponse.json({ ok: false, error: "invalid_response", message }, { status: 422 });
}

function validatePayload(input: unknown): AiTaskPayload | string {
  const body = asRecord(input);
  const task = asString(body.task);

  switch (task) {
    case "summarize": {
      const notes = asString(body.notes);
      if (notes.length < 20) return "Add some notes to summarise (at least a few sentences).";
      const style = body.style === "concise" || body.style === "detailed" ? body.style : "balanced";
      return {
        task: "summarize",
        subject: asString(body.subject, "General"),
        topic: asString(body.topic) || undefined,
        notes: notes.slice(0, 16000),
        style,
        includeDefinitions: Boolean(body.includeDefinitions),
      };
    }
    case "quiz": {
      const count = Math.round(asNumber(body.count, 5));
      const format =
        body.format === "short-answer" || body.format === "multiple-choice" ? body.format : "mixed";
      const difficulty =
        body.difficulty === "easy" || body.difficulty === "hard" ? body.difficulty : "medium";
      return {
        task: "quiz",
        subject: asString(body.subject, "General"),
        topic: asString(body.topic) || undefined,
        difficulty,
        count: Math.max(1, Math.min(10, count)),
        format,
      };
    }
    case "analogy": {
      const concept = asString(body.concept);
      if (concept.length < 2) return "Enter a concept to explain.";
      return {
        task: "analogy",
        subject: asString(body.subject, "General"),
        topic: asString(body.topic) || undefined,
        concept: concept.slice(0, 300),
        style: asString(body.style) || undefined,
      };
    }
    case "mindmap": {
      const topic = asString(body.topic) || asString(body.subject);
      if (!topic) return "Enter a topic for the mind map.";
      return {
        task: "mindmap",
        subject: asString(body.subject, "General"),
        topic: topic.slice(0, 160),
      };
    }
    case "diagnose": {
      const context = asString(body.context);
      if (context.length < 20) return "Add some evidence, such as answers or performance notes.";
      return {
        task: "diagnose",
        subject: asString(body.subject, "General"),
        topic: asString(body.topic) || undefined,
        context: context.slice(0, 12000),
      };
    }
    case "council": {
      const question = asString(body.question);
      const rawCouncillors = Array.isArray(body.councillors) ? body.councillors : [];
      const councillors = rawCouncillors
        .map((c) => asRecord(c))
        .map((c) => ({ name: asString(c.name), lens: asString(c.lens) }))
        .filter((c) => c.name)
        .slice(0, 6);
      if (question.length < 5) return "Enter a question for the council.";
      if (councillors.length === 0) return "Select at least one councillor.";
      return {
        task: "council",
        subject: asString(body.subject, "General"),
        topic: asString(body.topic) || undefined,
        question: question.slice(0, 5000),
        councillors,
      };
    }
    case "feedback": {
      const prompt = asString(body.prompt);
      const studentAnswer = asString(body.studentAnswer);
      const marks = Math.max(1, Math.min(30, Math.round(asNumber(body.marks, 4))));
      const markScheme = (Array.isArray(body.markScheme) ? body.markScheme : [])
        .map((p) => asRecord(p))
        .map((p) => ({ text: asString(p.text), marks: Math.max(0, asNumber(p.marks, 0)) }))
        .filter((p) => p.text);
      if (!prompt) return "The question is missing.";
      if (markScheme.length === 0) return "A mark scheme is required for feedback.";
      if (studentAnswer.length < 10) return "Write an answer before you ask for feedback.";
      return {
        task: "feedback",
        subject: asString(body.subject, "General"),
        level: asString(body.level, "SL"),
        prompt: prompt.slice(0, 5000),
        marks,
        markScheme,
        modelAnswer: asString(body.modelAnswer).slice(0, 6000),
        studentAnswer: studentAnswer.slice(0, 8000),
      };
    }
    default:
      return "Unknown AI task.";
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidRequest("The request body is not valid JSON.");
  }

  const payload = validatePayload(body);
  if (typeof payload === "string") return invalidRequest(payload);

  try {
    const { system, user } = buildTaskPrompt(payload);
    const { content, model } = await createChatCompletion({
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.4,
      json: true,
    });

    const parsed = parseJsonFromModel(content);
    if (parsed === null) return invalidResponse();

    switch (payload.task) {
      case "summarize": {
        const result = normalizeSummary(parsed);
        if (!result.overview && result.sections.length === 0) return invalidResponse();
        return NextResponse.json({ ok: true, result, model });
      }
      case "quiz": {
        const result = normalizeQuiz(parsed, payload);
        if (result.questions.length === 0) return invalidResponse("The AI did not return any usable questions. Try again.");
        return NextResponse.json({ ok: true, result, model });
      }
      case "analogy": {
        const result = normalizeAnalogy(parsed);
        if (!result.analogy) return invalidResponse();
        return NextResponse.json({ ok: true, result, model });
      }
      case "mindmap": {
        const result = normalizeMindMap(parsed, payload.topic);
        if (!result) return invalidResponse();
        return NextResponse.json({ ok: true, result, model });
      }
      case "diagnose": {
        const result = normalizeDiagnosis(parsed);
        const hasContent =
          result.strong.length + result.partial.length + result.needsRevision.length > 0 ||
          result.misconceptions.length > 0 ||
          result.nextSteps.length > 0;
        if (!hasContent) return invalidResponse();
        return NextResponse.json({ ok: true, result, model });
      }
      case "council": {
        const result = normalizeCouncil(parsed);
        if (result.responses.length === 0) return invalidResponse();
        return NextResponse.json({ ok: true, result, model });
      }
      case "feedback": {
        const result = normalizeFeedback(parsed, payload.marks);
        const hasContent = result.summary || result.points.length > 0 || result.improvements.length > 0;
        if (!hasContent) return invalidResponse();
        return NextResponse.json({ ok: true, result, model });
      }
    }
  } catch (error) {
    return aiErrorResponse(error);
  }
}
