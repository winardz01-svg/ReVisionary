import type { Difficulty, MindMapNode, QuizQuestion } from "@/types";

export interface AiStatus {
  configured: boolean;
  provider: "openrouter";
  model: string;
}

export interface SummaryResult {
  title: string;
  overview: string;
  sections: { heading: string; points: string[] }[];
  keyTerms: { term: string; definition: string }[];
}

export interface QuizResult {
  questions: QuizQuestion[];
}

export interface AnalogyResult {
  analogy: string;
  mapping: { concept: string; comparison: string }[];
  example: string;
  limits: string;
}

export interface MindMapResult {
  title: string;
  root: MindMapNode;
}

export interface DiagnosisResult {
  strong: { topic: string; evidence: string }[];
  partial: { topic: string; evidence: string }[];
  needsRevision: { topic: string; evidence: string }[];
  misconceptions: string[];
  nextSteps: string[];
}

export interface CouncilResult {
  responses: { councillor: string; perspective: string; keyPoints: string[] }[];
}

export interface FeedbackResult {
  suggestedMarks: number;
  totalMarks: number;
  summary: string;
  points: { criterion: string; awarded: boolean; comment: string }[];
  missing: string[];
  improvements: string[];
  revisit: string[];
}

export type AiTaskPayload =
  | {
      task: "summarize";
      subject: string;
      topic?: string;
      notes: string;
      style: "concise" | "balanced" | "detailed";
      includeDefinitions: boolean;
    }
  | {
      task: "quiz";
      subject: string;
      topic?: string;
      difficulty: Difficulty;
      count: number;
      format: "multiple-choice" | "short-answer" | "mixed";
    }
  | {
      task: "analogy";
      subject: string;
      topic?: string;
      concept: string;
      style?: string;
    }
  | {
      task: "mindmap";
      subject: string;
      topic: string;
    }
  | {
      task: "diagnose";
      subject: string;
      topic?: string;
      context: string;
    }
  | {
      task: "council";
      subject: string;
      topic?: string;
      question: string;
      councillors: { name: string; lens: string }[];
    }
  | {
      task: "feedback";
      subject: string;
      level: string;
      prompt: string;
      marks: number;
      markScheme: { text: string; marks: number }[];
      modelAnswer: string;
      studentAnswer: string;
    };

export type AiTaskName = AiTaskPayload["task"];

export interface AiErrorBody {
  ok: false;
  error: "not_configured" | "request_failed" | "invalid_response" | "invalid_request" | "timeout" | "network_error";
  message: string;
}

export interface ChatPayload {
  messages: { role: "user" | "assistant"; content: string }[];
  subject?: string;
  topic?: string;
}
