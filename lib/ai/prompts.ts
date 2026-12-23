import type { AiTaskPayload, ChatPayload } from "./types";
import type { ProviderMessage } from "./provider";

function clip(text: string, max = 12000): string {
  const trimmed = text.trim();
  return trimmed.length > max ? `${trimmed.slice(0, max)}\n…[truncated]` : trimmed;
}

function contextLine(subject?: string, topic?: string): string {
  const parts: string[] = [];
  if (subject) parts.push(`Subject: ${subject}.`);
  if (topic) parts.push(`Topic: ${topic}.`);
  return parts.join(" ");
}

export function buildChatMessages(payload: ChatPayload): ProviderMessage[] {
  const system = [
    "You are Revisionary's IB tutor. You help Diploma Programme students understand concepts; you are not an official IB examiner.",
    contextLine(payload.subject, payload.topic),
    "Teach, do not just answer. Explain step by step, use clear short paragraphs and short lists, and check understanding at the end.",
    "Use correct IB terminology and command terms. If the student asks for a simpler explanation, use simpler language and a concrete example.",
    "If the student asks about assessed work, guide them with hints and structure rather than writing a final submission for them.",
    "If you are not sure about a fact, say so. Keep answers focused and under about 300 words unless more detail is needed.",
  ]
    .filter(Boolean)
    .join("\n");

  const history: ProviderMessage[] = payload.messages
    .slice(-16)
    .map((m) => ({ role: m.role, content: clip(m.content, 4000) }));

  return [{ role: "system", content: system }, ...history];
}

const JSON_RULES = "Return ONLY valid JSON. Do not use markdown code fences. Do not add extra keys.";

export function buildTaskPrompt(payload: AiTaskPayload): { system: string; user: string } {
  switch (payload.task) {
    case "summarize":
      return {
        system: [
          "You are a study-skills assistant for IB students. You turn notes into clear revision summaries.",
          "Use accurate subject terminology. Do not invent facts that are not supported by the notes.",
          JSON_RULES,
          'JSON shape: {"title": string, "overview": string, "sections": [{"heading": string, "points": string[]}], "keyTerms": [{"term": string, "definition": string}]}',
          payload.style === "concise"
            ? "Keep the summary short: 2–3 sections with 2–3 points each."
            : payload.style === "detailed"
              ? "Give a detailed summary: 4–6 sections with 3–5 points each."
              : "Give a balanced summary: 3–5 sections with 2–4 points each.",
          payload.includeDefinitions
            ? "Include 4–8 key terms with concise definitions."
            : "Return an empty keyTerms array.",
        ].join("\n"),
        user: `${contextLine(payload.subject, payload.topic)}\n\nNOTES:\n${clip(payload.notes)}`,
      };
    case "quiz":
      return {
        system: [
          "You write short IB-style practice quizzes for Diploma Programme students.",
          "Questions must be original, unambiguous and answerable from the syllabus.",
          JSON_RULES,
          'JSON shape: {"questions": [{"type": "multiple-choice" | "short-answer", "prompt": string, "options": string[4], "correctIndex": number (0-3), "modelAnswer": string, "explanation": string}]}',
          'For "multiple-choice": provide exactly 4 options and correctIndex from 0 to 3.',
          'For "short-answer": omit options and correctIndex, and give a concise modelAnswer.',
          `Difficulty: ${payload.difficulty}. Question format: ${payload.format}.`,
        ].join("\n"),
        user: `${contextLine(payload.subject, payload.topic)}\nGenerate ${payload.count} questions.`,
      };
    case "analogy":
      return {
        system: [
          "You explain difficult IB concepts with simple, accurate analogies.",
          "Do not use the analogy to state anything scientifically wrong. Be honest about where the analogy breaks down.",
          JSON_RULES,
          'JSON shape: {"analogy": string, "mapping": [{"concept": string, "comparison": string}], "example": string, "limits": string}',
          payload.style ? `Preferred analogy setting: ${payload.style}.` : "",
        ]
          .filter(Boolean)
          .join("\n"),
        user: `${contextLine(payload.subject, payload.topic)}\nConcept to explain: ${clip(payload.concept, 500)}`,
      };
    case "mindmap":
      return {
        system: [
          "You build revision mind maps for IB students.",
          "Return a tree with a short root label, 3–6 main branches, and 2–4 child nodes per branch where useful.",
          "Each node has a short label (1–4 words) and a one-sentence note that explains or defines it.",
          JSON_RULES,
          'JSON shape: {"title": string, "root": {"label": string, "note": string, "children": [{"label": string, "note": string, "children": []}]}}',
        ].join("\n"),
        user: `${contextLine(payload.subject, payload.topic)}\nBuild a revision mind map for this topic.`,
      };
    case "diagnose":
      return {
        system: [
          "You are a diagnostic learning assistant for IB students. You analyse performance notes and answers to find knowledge gaps.",
          "Base your analysis only on the evidence given. Do not invent scores or facts.",
          "Be specific, constructive and practical.",
          JSON_RULES,
          'JSON shape: {"strong": [{"topic": string, "evidence": string}], "partial": [{"topic": string, "evidence": string}], "needsRevision": [{"topic": string, "evidence": string}], "misconceptions": string[], "nextSteps": string[]}',
        ].join("\n"),
        user: `${contextLine(payload.subject, payload.topic)}\n\nPERFORMANCE EVIDENCE:\n${clip(payload.context)}`,
      };
    case "council":
      return {
        system: [
          "You simulate a council of subject specialists who each give a short analysis of a student's learning question.",
          "Each councillor must answer from their own lens only. Be concrete and practical. Do not claim to be an official IB examiner or give official grades.",
          JSON_RULES,
          'JSON shape: {"responses": [{"councillor": string, "perspective": string, "keyPoints": string[]}]}',
          `Councillors: ${payload.councillors.map((c) => `${c.name} (${c.lens})`).join("; ")}.`,
          "Return one response per councillor, in the same order and with the same names.",
        ].join("\n"),
        user: `${contextLine(payload.subject, payload.topic)}\n\nSTUDENT QUESTION:\n${clip(payload.question, 4000)}`,
      };
    case "feedback":
      return {
        system: [
          "You are an IB-style formative examiner. You give feedback on a student's practice answer against the supplied mark scheme.",
          "This is formative feedback for learning. It is NOT an official IB grade. Do not claim to be the IB or an official examiner.",
          "Award marks only for points that match the mark scheme or are clearly equivalent. Be encouraging but honest.",
          JSON_RULES,
          `JSON shape: {"suggestedMarks": number, "totalMarks": ${payload.marks}, "summary": string, "points": [{"criterion": string, "awarded": boolean, "comment": string}], "missing": string[], "improvements": string[], "revisit": string[]}`,
          "suggestedMarks must be an integer from 0 to the total marks.",
        ].join("\n"),
        user: [
          `Subject: ${payload.subject} (${payload.level}).`,
          `QUESTION:\n${clip(payload.prompt, 3000)}`,
          `MARK SCHEME:\n${payload.markScheme.map((p, i) => `${i + 1}. [${p.marks}] ${p.text}`).join("\n")}`,
          `MODEL ANSWER (for reference):\n${clip(payload.modelAnswer, 2500)}`,
          `STUDENT ANSWER:\n${clip(payload.studentAnswer, 6000)}`,
        ].join("\n\n"),
      };
  }
}

/** Parse JSON from a model response, tolerating code fences or extra text. */
export function parseJsonFromModel(content: string): unknown {
  const trimmed = content.trim();
  const withoutFences = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  try {
    return JSON.parse(withoutFences);
  } catch {
    const start = withoutFences.indexOf("{");
    const end = withoutFences.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(withoutFences.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}
