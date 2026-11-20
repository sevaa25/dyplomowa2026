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
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle} from "@/components/ui/alert-dialog";

const QUESTIONS_PER_PAGE = 7;

interface TestTakerProps {
  testContext: TakenTestContext;
}

export default function TestTaker({ testContext }: TestTakerProps) {
  const { testId, name, questions } = testContext;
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

  if (page === 0) return <TestIntro testContext={testContext} onStart={() => setPage(1)} />;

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
      const result = await submitTest({testId, startedAt: startedAt ?? new Date().toISOString(), answers});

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
    <div className="mx-auto w-full max-w-4xl rounded-xl border border-border bg-white p-6 shadow-sm sm:p-10 dark:bg-card space-y-8 my-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
        <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">{name}</h2>

        <div className="flex items-center gap-2.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-medium text-sky-900 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-200">
          <span>Strona <strong>{safePage}</strong> z <strong>{totalPages}</strong></span>
          <span className="text-sky-300 dark:text-sky-700">|</span>
          <span>Odpowiedzi: <strong>{Object.keys(answers).length}</strong>/{questions.length}</span>
        </div>
      </div>

      <div className="space-y-6">
        {currentQuestions.map((q, idx) => {
          const selectedAnswerIndex = q.answers.findIndex((a) => a.id === answers[q.id]);

          return (
            <div key={q.id}
              className="rounded-xl border-2 border-border/80 bg-card shadow-md transition-shadow hover:shadow-lg [&>div]:border-0 [&>div]:shadow-none">
              <TestQuestionCard questionNumber={startIndex + idx + 1} totalQuestions={questions.length} text={q.text}
                description={q.description} answers={q.answers} selectedAnswerIndex={selectedAnswerIndex !== -1 ? selectedAnswerIndex : null}
                onSelectAnswer={(ansIdx) => setAnswer(q.id, q.answers[ansIdx].id)}/>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-border pt-6">
        <Button type="button" variant="destructive" onClick={() => goToPage(safePage - 1)}>
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Wstecz
        </Button>

        {isLastPage ? (
          <Button type="button" onClick={handleNext} className="bg-[#24A1DE] text-white shadow-sm transition-colors hover:bg-[#1d8ec6]">
            Zakończ
            <Send className="ml-1.5 h-4 w-4" />
          </Button>
        ) : (
          <Button type="button" onClick={handleNext} className="bg-emerald-600 text-white transition-colors hover:bg-emerald-700">
            Dalej
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        )}
      </div>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent className="!max-w-2xl w-[92vw] sm:w-[640px] rounded-2xl border-2 border-border/80 bg-card p-6 shadow-2xl sm:p-8">
          <AlertDialogHeader className="space-y-4">
            <AlertDialogTitle className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">Zakończenie testu</AlertDialogTitle>
          </AlertDialogHeader>

          <AlertDialogFooter className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-border/60 pt-6">
            <AlertDialogCancel disabled={isPending} variant="destructive" className="h-10 bg-destructive/10 hover:bg-destructive/20 transition-colors border-destructive/50">
              Wróć do pytań
            </AlertDialogCancel>
            <Button type="button" disabled={isPending} onClick={handleFinalSubmit} className="h-10 bg-send text-white shadow-md hover:bg-send-hover active:bg-send-active transition-all">
              <Send className="mr-1.5 h-4 w-4" />
              Zakończ
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}