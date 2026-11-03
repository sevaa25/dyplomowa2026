"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Eye, EyeOff, HelpCircle } from "lucide-react";
import { QuestionDto } from "@/lib/validations/test";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import TestQuestionCard from "./shared/test-question-card";

interface TestPreviewQuestionsProps {
  questions: QuestionDto[];
}

export default function TestPreviewQuestions({questions}: TestPreviewQuestionsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAdminWeights, setShowAdminWeights] = useState(true);
  const safeIndex = Math.min(currentIndex, questions.length - 1);
  const currentQuestion = questions[safeIndex];

  return (
    <div className="border-t border-border pt-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Podgląd pytań ({questions.length})
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">Wizualna reprezentacja utworzonych pytań.</p>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={() => setShowAdminWeights((prev) => !prev)} className="h-8 text-xs">
          {showAdminWeights ? (
            <>
              <EyeOff className="mr-1.5 h-3.5 w-3.5" />
              Ukryj wagi
            </>
          ) : (
            <>
              <Eye className="mr-1.5 h-3.5 w-3.5" />
              Pokaż wagi
            </>
          )}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-muted/20 p-2.5">
        {questions.map((_, idx) => {
          const isCurrent = idx === safeIndex;

          return (
            <button key={idx} type="button" onClick={() => setCurrentIndex(idx)}
              className={cn(
                "flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-xs font-semibold transition-all",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border/60 bg-background text-muted-foreground hover:border-border hover:text-foreground"
              )} title={`Pytanie ${idx + 1}`}>
              {idx + 1}
            </button>
          );
        })}
      </div>

      <TestQuestionCard questionNumber={safeIndex + 1} totalQuestions={questions.length} text={currentQuestion.text}
        description={currentQuestion.description} answers={currentQuestion.answers} showAdminWeights={showAdminWeights}/>

      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" size="sm" disabled={safeIndex === 0} onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}>
          <ChevronLeft className="mr-1.5 h-4 w-4" />
          Poprzednie
        </Button>

        <span className="text-xs font-medium text-muted-foreground">
          Pytanie {safeIndex + 1} z {questions.length}
        </span>

        <Button type="button" variant="outline" size="sm" disabled={safeIndex === questions.length - 1}
          onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}>
          Następne
          <ChevronRight className="ml-1.5 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}