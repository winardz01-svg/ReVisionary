import type { MindMapNode, QuizQuestion } from "@/types";
import { uid, clamp } from "@/lib/utils";
import type {
  AiTaskPayload,
  AnalogyResult,
  CouncilResult,
  DiagnosisResult,
  FeedbackResult,
  MindMapResult,
  QuizResult,
  SummaryResult,
} from "./types";

type JsonRecord = Record<string, unknown>;

export function asRecord(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as JsonRecord) : {};
}

export function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

export function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function asStringArray(value: unknown): string[] {
  return asArray(value)
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter(Boolean);
}

export function normalizeSummary(parsed: unknown): SummaryResult {
  const obj = asRecord(parsed);
  return {
    title: asString(obj.title, "Summary"),
    overview: asString(obj.overview),
    sections: asArray(obj.sections).map((section) => {
      const s = asRecord(section);
      return { heading: asString(s.heading, "Section"), points: asStringArray(s.points) };
    }),
    keyTerms: asArray(obj.keyTerms).map((term) => {
      const t = asRecord(term);
      return { term: asString(t.term), definition: asString(t.definition) };
    }),
  };
}

export function normalizeQuiz(parsed: unknown, payload: Extract<AiTaskPayload, { task: "quiz" }>): QuizResult {
  const obj = asRecord(parsed);
  const items = asArray(obj.questions).slice(0, Math.max(1, payload.count));
  const questions: QuizQuestion[] = [];

  items.forEach((item, index) => {
    const o = asRecord(item);
    const prompt = asString(o.prompt);
    if (!prompt) return;
    const requestedType =
      o.type === "multiple-choice" || o.type === "short-answer"
        ? o.type
        : payload.format === "short-answer"
          ? "short-answer"
          : "multiple-choice";
    const options = asStringArray(o.options).slice(0, 6);
    const explanation = asString(o.explanation) || undefined;
    const modelAnswer = asString(o.modelAnswer) || undefined;

    if (requestedType === "multiple-choice" && options.length >= 2) {
      const correctIndex = Math.round(clamp(asNumber(o.correctIndex, 0), 0, options.length - 1));
      questions.push({
        id: `aiq_${index + 1}`,
        type: "multiple-choice",
        prompt,
        options,
        correctIndex,
        explanation,
      });
    } else {
      questions.push({
        id: `aiq_${index + 1}`,
        type: "short-answer",
        prompt,
        modelAnswer,
        explanation,
      });
    }
  });

  return { questions };
}

export function normalizeAnalogy(parsed: unknown): AnalogyResult {
  const obj = asRecord(parsed);
  return {
    analogy: asString(obj.analogy),
    mapping: asArray(obj.mapping).map((item) => {
      const m = asRecord(item);
      return { concept: asString(m.concept), comparison: asString(m.comparison) };
    }),
    example: asString(obj.example),
    limits: asString(obj.limits),
  };
}

function normalizeNode(raw: unknown, depth = 0): MindMapNode | null {
  const o = asRecord(raw);
  const label = asString(o.label);
  if (!label) return null;
  const note = asString(o.note);
  const children =
    depth >= 3
      ? []
      : asArray(o.children)
          .map((child) => normalizeNode(child, depth + 1))
          .filter((child): child is MindMapNode => Boolean(child));
  return { id: uid("mm"), label: label.slice(0, 80), note: note ? note.slice(0, 300) : undefined, children };
}

export function normalizeMindMap(parsed: unknown, fallbackTitle: string): MindMapResult | null {
  const obj = asRecord(parsed);
  const root = normalizeNode(obj.root ?? parsed);
  if (!root) return null;
  return { title: asString(obj.title, fallbackTitle) || fallbackTitle, root };
}

export function normalizeDiagnosis(parsed: unknown): DiagnosisResult {
  const obj = asRecord(parsed);
  const mapEntries = (value: unknown) =>
    asArray(value)
      .map((item) => {
        const o = asRecord(item);
        return { topic: asString(o.topic), evidence: asString(o.evidence) };
      })
      .filter((item) => item.topic);
  return {
    strong: mapEntries(obj.strong),
    partial: mapEntries(obj.partial),
    needsRevision: mapEntries(obj.needsRevision),
    misconceptions: asStringArray(obj.misconceptions),
    nextSteps: asStringArray(obj.nextSteps),
  };
}

export function normalizeCouncil(parsed: unknown): CouncilResult {
  const obj = asRecord(parsed);
  return {
    responses: asArray(obj.responses)
      .map((item) => {
        const o = asRecord(item);
        return {
          councillor: asString(o.councillor, "Councillor"),
          perspective: asString(o.perspective),
          keyPoints: asStringArray(o.keyPoints),
        };
      })
      .filter((r) => r.perspective || r.keyPoints.length > 0),
  };
}

export function normalizeFeedback(parsed: unknown, totalMarks: number): FeedbackResult {
  const obj = asRecord(parsed);
  const rawPoints = asArray(obj.points)
    .map((item) => {
      const o = asRecord(item);
      return {
        criterion: asString(o.criterion, "Point"),
        awarded: Boolean(o.awarded),
        comment: asString(o.comment),
      };
    })
    .filter((p) => p.criterion);
  return {
    suggestedMarks: Math.round(clamp(asNumber(obj.suggestedMarks, 0), 0, totalMarks)),
    totalMarks,
    summary: asString(obj.summary),
    points: rawPoints,
    missing: asStringArray(obj.missing),
    improvements: asStringArray(obj.improvements),
    revisit: asStringArray(obj.revisit),
  };
}
