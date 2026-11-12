"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Send } from "lucide-react";
import { TakenTestContext } from "@/lib/services/grab-test";
import { submitTest } from "@/actions/submission";
import { useTestTakingActions, useTestTakingAnswers, useTestTakingHydration, useTestTakingPage, useTestTakingStartedAt} from "@/stores/useTestTakingStore";
import TestIntro from "./test-intro";
import TestQuestionCard from "@/components/admin/test-creator/shared/test-question-card";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle} from "@/components/ui/alert-dialog";

const QUESTIONS_PER_PAGE = 7;

interface TestTakerProps {
  testContext: TakenTestContext;
}

export default function TestTaker({ testContext }: TestTakerProps) {
  const {testId, name, questions } = testContext;
  const router = useRouter();
  const page = useTestTakingPage();
  const answers = useTestTakingAnswers();
  const startedAt = useTestTakingStartedAt();
  const hasHydrated = useTestTakingHydration();
  const { initSession, setPage, setAnswer, clearSession } = useTestTakingActions();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (hasHydrated) initSession(testId);
  }, [hasHydrated, testId, initSession]);

  if (!hasHydrated) return null;

  if (page === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl">
        <TestIntro testContext={testContext} onStart={() => setPage(1)} />
      </div>
    );
  }

  const totalPages = Math.ceil(questions.length / QUESTIONS_PER_PAGE);
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * QUESTIONS_PER_PAGE;
  const currentQuestions = questions.slice(startIndex, startIndex + QUESTIONS_PER_PAGE);
  const isLastPage = safePage === totalPages;

  const goToPage = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validateCurrentPage = () => {
    const firstUnanswered = currentQuestions.find((q) => !answers[q.id]);

    if (firstUnanswered) {
      const globalNumber = questions.findIndex((q) => q.id === firstUnanswered.id) + 1;
      toast.add({ type: "error", description: `Udziel odpowiedzi na pytanie #${globalNumber} przed przejściem dalej.`});
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentPage()) return;
    
    if (isLastPage) setIsConfirmOpen(true);
    else goToPage(safePage + 1);
  };

  const handleFinalSubmit = () => {
    startTransition(async () => {
      const result = await submitTest({ testId, startedAt: startedAt ?? new Date().toISOString(), answers});

      if (!result.success) {
        setIsConfirmOpen(false);
        toast.add({ type: "error", description: result.error });
        return;
      }

      clearSession();
      setIsConfirmOpen(false);
      toast.add({ type: "success", description: "Twój test został pomyślnie przesłany." });
      router.push(`/tests/${testId}/results/${result.submissionId}`);
    });
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-border/60 bg-muted/20 px-4 py-3 text-xs">
        <span className="font-semibold text-foreground">{name}</span>
        <span className="text-muted-foreground">
          Strona <strong className="text-foreground">{safePage}</strong> z{" "}
          <strong className="text-foreground">{totalPages}</strong> (Udzielono odpowiedzi:{" "}
          <strong className="text-foreground">{Object.keys(answers).length}</strong>/{questions.length})
        </span>
      </div>

      <div className="space-y-6">
        {currentQuestions.map((q, idx) => {
          const selectedAnswerIndex = q.answers.findIndex((a) => a.id === answers[q.id]);

          return (
            <TestQuestionCard key={q.id} questionNumber={startIndex + idx + 1}
              totalQuestions={questions.length} text={q.text} description={q.description}
              answers={q.answers} selectedAnswerIndex={selectedAnswerIndex !== -1 ? selectedAnswerIndex : null}
              onSelectAnswer={(ansIdx) => setAnswer(q.id, q.answers[ansIdx].id)}/>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-border pt-6">
        <Button type="button" variant="outline" onClick={() => goToPage(safePage - 1)}>
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Wstecz
        </Button>

        <Button type="button" onClick={handleNext}>
          {isLastPage ? (
            <>
              Zakończ i wyślij
              <Send className="ml-1.5 h-4 w-4" />
            </>
          ) : (
            <>
              Dalej
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Zakończenie testu</AlertDialogTitle>
            <AlertDialogDescription>
              Czy na pewno chcesz przesłać swoje odpowiedzi w teście „{name}” i przejść do podsumowania wyników?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
            <AlertDialogCancel disabled={isPending}>Wróć do pytań</AlertDialogCancel>
            <Button type="button" disabled={isPending} onClick={handleFinalSubmit}>
              <Send className="mr-1.5 h-4 w-4" />
              Wyślij odpowiedzi
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}