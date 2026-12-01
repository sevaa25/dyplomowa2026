"use client";

import { useState } from "react";
import Link from "next/link";
import { BarChart3, Calendar, Clock, FileText, Home, MessageSquare, RotateCcw, Users } from "lucide-react";
import { SubmissionResultContext } from "@/lib/services/test-results";
import { Button } from "@/components/ui/button";
import RetakeTestModal from "@/components/shared/retake-test-modal";
import TestRating from "./test-rating";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { checkIfTestTaken } from "@/actions/submission";
import { useTestTakingActions } from "@/stores/useTestTakingStore";

interface TestResultsViewProps {
  result: SubmissionResultContext;
}

function formatDuration(startedAt: string, completedAt: string) {
  const totalSeconds = Math.max(1, Math.round((new Date(completedAt).getTime() - new Date(startedAt).getTime()) / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes} min ${seconds} s` : `${seconds} s`;
}

export default function TestResults({ result }: TestResultsViewProps) {
  const { submissionId, testId, testName, categories, startedAt, completedAt, totalAttempts, userRating, profileResults, latestTestId } = result;
  const router = useRouter();
  const {clearSession} = useTestTakingActions();
  const [retakeTestId, setRetakeTestId] = useState<string | null>(null);
  const [isCheckingRetake, setIsCheckingRetake] = useState(false);
  const isOutdated = Boolean(latestTestId && latestTestId !== testId);
  const formattedDate = new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium", timeStyle: "short" }).format(new Date(completedAt));

  const handleRetakeClick = async () => {
    if (!latestTestId) return;

    if (!isOutdated) {
      setRetakeTestId(testId);
      return;
    }

    setIsCheckingRetake(true);
    const hasTakenLatest = await checkIfTestTaken(latestTestId);
    setIsCheckingRetake(false);

    if (hasTakenLatest) {
      setRetakeTestId(latestTestId);
      return;
    }

    clearSession();
    router.push(`/tests/${latestTestId}`);
  };
  return (
    <div className="mx-auto w-full max-w-4xl rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8 space-y-6">
      <div className="space-y-4">
        <div className="text-center">
          <h1 className="text-xl font-bold uppercase tracking-wider text-foreground">WYNIKI TESTU</h1>
          <p className="mt-1 text-sm text-muted-foreground">Podsumowanie Twojego podejścia oraz rozkład profili.</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h2 className="text-base font-bold text-foreground">{testName}</h2>
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <span key={cat} className="inline-flex items-center rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {cat}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary" />
              <span>Data ukończenia: <strong className="text-foreground">{formattedDate}</strong></span>
            </div>

            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary" />
              <span>Czas podejścia: <strong className="text-foreground">{formatDuration(startedAt, completedAt)}</strong></span>
            </div>

            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-primary" />
              <span>Test zawiera: <strong className="text-foreground">{totalAttempts} innych podejść</strong></span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <h2 className="text-base font-semibold text-foreground">Porównanie do innych oproszonych</h2>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">Pionowy znacznik wskazuje średnią wartość profila ze wszystkich podejść.</p>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />Twój wynik
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-0.5 bg-foreground" />Średnia testu
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4 space-y-4">
          {profileResults.map((prof) => {
            const diff = prof.profilePercent - prof.avgProfilePercent;

            return (
              <div key={prof.profileId} className="space-y-2 border-b border-border/60 pb-4 last:border-b-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="max-w-xl">
                    <h3 className="text-sm font-semibold text-foreground">{prof.name}</h3>
                    {prof.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground">{prof.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono font-semibold text-primary">
                      {prof.profilePercent}% ({prof.profilePoints} pkt)
                    </span>
                    <span className="font-mono text-muted-foreground">śr. {prof.avgProfilePercent}%</span>
                    <span className={cn("font-mono font-medium", diff > 0 ? "text-emerald-600 dark:text-emerald-400" : diff < 0 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>
                      {diff > 0 ? `+${diff}%` : `${diff}%`}
                    </span>
                  </div>
                </div>

                <div className="relative h-3 w-full rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${Math.max(0, Math.min(100, prof.profilePercent))}%` }}
                  />
                  <div className="absolute -top-1 h-5 w-0.5 rounded-full bg-foreground shadow-sm"
                    style={{ left: `${Math.max(0, Math.min(100, prof.avgProfilePercent))}%` }}
                    title={`Średnia testu: ${prof.avgProfilePercent}% (${prof.avgProfilePoints} pkt)`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <TestRating submissionId={submissionId} initialRating={userRating} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <Button variant="outline">
          <Link href="/tests" className="flex items-center">
            <Home className="mr-1.5 h-4 w-4" />
            Wróć do testów
          </Link>
        </Button>

        {latestTestId && (
          <Button type="button" variant="ghost" className="text-destructive hover:bg-white hover:text-destructive hover:scale-[1.03]" disabled={isCheckingRetake} onClick={handleRetakeClick}>
            <RotateCcw className="mr-1.5 h-4 w-4" />
            {isOutdated ? "Rozwiąż najnowszą wersję" : "Rozwiąż ponownie"}
          </Button>
        )}

        <Button>
          <Link href={`/tests/${testId}/forum`} className="flex items-center">
            <MessageSquare className="mr-1.5 h-4 w-4" />
            Przejdź do forum i komentarzy
          </Link>
        </Button>
      </div>

      <RetakeTestModal testId={retakeTestId} onClose={() => setRetakeTestId(null)} />    </div>
  );
}