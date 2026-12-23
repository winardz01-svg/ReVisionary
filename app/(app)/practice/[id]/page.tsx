import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuestionWorkspace } from "@/components/practice/question-workspace";
import { PRACTICE_QUESTIONS, getPracticeQuestion } from "@/lib/data/questions";

// Only known demo question IDs are valid. Unknown IDs get a real 404 response.
export const dynamicParams = false;

export function generateStaticParams() {
  return PRACTICE_QUESTIONS.map((question) => ({ id: question.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const question = getPracticeQuestion(id);
  return {
    title: question ? `Practice: ${question.subtopic}` : "Question",
  };
}

export default async function QuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const question = getPracticeQuestion(id);
  if (!question) notFound();
  return <QuestionWorkspace questionId={id} />;
}
