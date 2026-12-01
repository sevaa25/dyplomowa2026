"use client";

import { useRouter } from "next/navigation";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useTestTakingActions } from "@/stores/useTestTakingStore";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle} from "@/components/ui/alert-dialog";

interface RetakeTestModalProps {
  testId: string | null;
  onClose: () => void;
}

export default function RetakeTestModal({ testId, onClose }: RetakeTestModalProps) {
  const router = useRouter();
  const { clearSession } = useTestTakingActions();

  const handleConfirmRetake = () => {
    if (!testId) return;
    clearSession();
    onClose();
    router.push(`/tests/${testId}`);
  };

  return (
    <AlertDialog open={Boolean(testId)} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="!max-w-2xl w-[92vw] sm:w-[640px] rounded-2xl border-2 border-border/80 bg-card p-6 shadow-2xl sm:p-8">
        <AlertDialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <AlertDialogTitle className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Ponowne rozwiązanie testu
              </AlertDialogTitle>
              <p className="text-xs text-muted-foreground">
                Ten test został już wcześniej przez Ciebie rozwiązany.
              </p>
            </div>
          </div>

          <p className="pt-1 text-sm text-muted-foreground leading-relaxed">
            Rozpoczęcie nowego podejścia trwale nadpisze Twój poprzedni wynik oraz
            udzielone odpowiedzi w bazie danych. Czy na pewno chcesz kontynuować?
          </p>
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-6 flex flex-col-reverse gap-3 border-t border-border/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <AlertDialogCancel variant="ghost" className="h-10 border-muted/50 hover:bg-muted">
            Anuluj
          </AlertDialogCancel>

          <Button type="button" variant="ghost" className="h-10 text-destructive hover:bg-white hover:text-destructive hover:scale-[1.03]" onClick={handleConfirmRetake}>
            <RotateCcw className="mr-1.5 h-4 w-4" />
            Rozwiąż ponownie
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}