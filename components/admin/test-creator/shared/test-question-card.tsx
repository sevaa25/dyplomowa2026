"use client";

import { AnswerDto } from "@/lib/validations/test";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { resolveQuestionVariant, VARIANT_BADGE_LABELS } from "@/lib/services/question-layout-generator";


interface TestQuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  text: string;
  description?: string | null;
  answers: AnswerDto[];
  selectedAnswerIndex?: number | null;
  onSelectAnswer?: (answerIndex: number) => void;
  showAdminWeights?: boolean;
}

export default function TestQuestionCard({ questionNumber, totalQuestions, text, description, answers, selectedAnswerIndex = null,
  onSelectAnswer, showAdminWeights = false}: TestQuestionCardProps) {

  const variant = resolveQuestionVariant(answers);
  const isInteractive = Boolean(onSelectAnswer);
  const renderAdminWeights = (answer: AnswerDto) => {
    if (!showAdminWeights) return null;

    return (
      <div className="mt-2 flex flex-wrap gap-1 border-t border-border/60 pt-2">
        {answer.profiles.map((p, idx) => (
          <span key={idx}
            className="inline-flex items-center rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {p.profile}:{" "}
            <strong className="ml-1 text-foreground">{p.weight > 0 ? `+${p.weight}` : `-${p.weight}`}</strong>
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
              <strong className="text-foreground">
                {VARIANT_BADGE_LABELS[variant.type]}
              </strong>
            </span>
          )}
        </div>

        <h4 className="text-base font-semibold leading-snug text-foreground sm:text-lg">{text}</h4>

        {description?.trim() && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>

      {variant.type === "SCALE" && (
        <div className={cn("grid grid-cols-1 gap-2.5",
            answers.length === 7 ? "sm:grid-cols-7" : "sm:grid-cols-5")}>
          {answers.map((ans, idx) => {
            const isSelected = selectedAnswerIndex === idx;
            
            return (
              <div key={idx} role={isInteractive ? "button" : undefined}
                tabIndex={isInteractive ? 0 : undefined} onClick={() => onSelectAnswer?.(idx)}
                className={cn(
                  "flex flex-col justify-between rounded-lg border-2 p-3 text-left sm:text-center transition-all duration-150 select-none",
                  isInteractive && "cursor-pointer focus:outline-none",
                  isSelected ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20 shadow-sm font-semibold"
                    : "border-border/60 bg-muted/20 text-foreground",
                  isInteractive && !isSelected && "text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground"
                )}>
                <div className="flex items-center gap-2.5 sm:flex-col sm:justify-center">
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                      isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground")}>
                    {idx + 1}
                  </span>
                  <span className="text-xs leading-tight">{ans.text}</span>
                </div>

                {renderAdminWeights(ans)}
              </div>
            );
          })}
        </div>
      )}

      {variant.type === "SELF_RATING" && (
        <div className="space-y-3">
          {(variant.leftLabel || variant.rightLabel) && (
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>{variant.leftLabel ?? ""}</span>
              <span>{variant.rightLabel ?? ""}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
            {answers.map((ans, idx) => {
              const isSelected = selectedAnswerIndex === idx;
              return (
                <div key={idx} role={isInteractive ? "button" : undefined}
                  tabIndex={isInteractive ? 0 : undefined} onClick={() => onSelectAnswer?.(idx)}
                  className={cn(
                    "flex flex-col items-center justify-between rounded-lg border-2 p-3 transition-all duration-150 select-none",
                    isInteractive && "cursor-pointer focus:outline-none",
                    isSelected ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20 shadow-sm font-semibold"
                      : "border-border/60 bg-muted/20 text-foreground",
                    isInteractive && !isSelected && "text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground")}>
                  <span className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-bold",
                      isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground")}>
                    {variant.steps[idx]}
                  </span>

                  {renderAdminWeights(ans)}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {variant.type === "FORCED_CHOICE" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {answers.map((ans, idx) => {
            const isSelected = selectedAnswerIndex === idx;
            return (
              <div key={idx} role={isInteractive ? "button" : undefined}
                tabIndex={isInteractive ? 0 : undefined} onClick={() => onSelectAnswer?.(idx)}
                className={cn(
                  "flex flex-col justify-between rounded-lg border-2 p-4 text-left transition-all duration-150 select-none",
                  isInteractive && "cursor-pointer focus:outline-none",
                  isSelected ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20 shadow-sm font-semibold"
                    : "border-border/60 bg-muted/20 text-foreground",
                  isInteractive && !isSelected && "text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                        isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground")}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-sm leading-relaxed">
                      {ans.text}
                    </span>
                  </div>

                  {isInteractive && (
                    <div className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        isSelected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30 bg-transparent")}>
                      {isSelected && (
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      )}
                    </div>
                  )}
                </div>
                {renderAdminWeights(ans)}
              </div>
            );
          })}
        </div>
      )}

      {variant.type === "VERTICAL_CHOICE" && (
        <div className="space-y-2.5">
          {answers.map((ans, idx) => {
            const isSelected = selectedAnswerIndex === idx;
            return (
              <div key={idx} role={isInteractive ? "button" : undefined} tabIndex={isInteractive ? 0 : undefined}
                onClick={() => onSelectAnswer?.(idx)}
                className={cn(
                  "flex w-full flex-col justify-between rounded-lg border-2 p-3.5 text-left transition-all duration-150 select-none",
                  isInteractive && "cursor-pointer focus:outline-none",
                  isSelected ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20 shadow-sm font-semibold"
                    : "border-border/60 bg-muted/20 text-foreground",
                  isInteractive && !isSelected && "text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground")}>
                <div className="flex w-full items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                        isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground")}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-sm">
                      {ans.text}
                    </span>
                  </div>

                  {isInteractive && (
                    <div className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        isSelected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30 bg-transparent")}>
                      {isSelected && (
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      )}
                    </div>
                  )}
                </div>

                {renderAdminWeights(ans)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}