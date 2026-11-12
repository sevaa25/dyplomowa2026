"use client";

import { resolveQuestionVariant } from "@/lib/services/question-layout-generator";
import { RESOLVED_BADGE_LABELS } from "@/data/tests-data";
import { TestQuestionLayout } from "./test-question-layout";

export interface QuestionCardAnswer {
  id?: string;
  text: string;
  profiles?: { profile: string; weight: number }[];
}

interface TestQuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  text: string;
  description?: string | null;
  answers: QuestionCardAnswer[];
  selectedAnswerIndex?: number | null;
  onSelectAnswer?: (answerIndex: number) => void;
  showAdminWeights?: boolean;
}

export default function TestQuestionCard({ questionNumber, totalQuestions, text, description, answers, selectedAnswerIndex = null,
  onSelectAnswer, showAdminWeights = false}: TestQuestionCardProps) {

  const variant = resolveQuestionVariant(answers);
  const renderAdminWeights = (answer: QuestionCardAnswer) => {
    if (!showAdminWeights) return null;

    return (
      <div className="mt-2 flex flex-wrap gap-1 border-t border-border/60 pt-2">
        {answer.profiles?.map((p, idx) => (
          <span key={idx}
            className="inline-flex items-center rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {p.profile}:{" "}
            <strong className="ml-1 text-foreground">{p.weight > 0 ? `+${p.weight}` : `${p.weight}`}</strong>
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6 space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-semibold text-foreground">
            Pytanie {questionNumber} z {totalQuestions}
          </span>

          {showAdminWeights && (
            <span className="text-xs font-medium text-muted-foreground">
              Rozpoznany układ:{" "}
              <strong className="text-foreground">{RESOLVED_BADGE_LABELS[variant.type]}</strong>
            </span>
          )}
        </div>

        <h4 className="text-base font-semibold leading-snug text-foreground sm:text-lg">{text}</h4>
        {description?.trim() && ( <p className="text-xs text-muted-foreground">{description}</p>)}
      </div>

      <TestQuestionLayout variant={variant} answers={answers} selectedAnswerIndex={selectedAnswerIndex} 
      onSelectAnswer={onSelectAnswer!} renderWeights={renderAdminWeights} />

    </div>
  );
}