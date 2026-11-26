import Link from "next/link";
import { AlertTriangle, ChevronRight, ClipboardList, Lock } from "lucide-react";
import { ProfileAttemptItem } from "@/lib/services/profile";

interface ProfileAttemptsProps {
  attempts: ProfileAttemptItem[];
}

export default function ProfileAttempts({ attempts }: ProfileAttemptsProps) {
  return (
    <div className="border-t border-border pt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            <h2 className="text-base font-semibold text-foreground">Twoje rozwiązane testy ({attempts.length})</h2>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">Kliknij wybrany test, aby zobaczyć szczegółowe wyniki.</p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/30 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
          <Lock className="h-3 w-3" />
          Widoczne tylko dla Ciebie
        </span>
      </div>

      {attempts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
          Nie rozwiązałeś jeszcze żadnego testu.
        </div>
      ) : (
        <div className="space-y-2.5">
          {attempts.map((item) => {
            const formattedDate = new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium", timeStyle: "short"}).format(new Date(item.completedAt));

            return (
              <Link key={item.submissionId} href={`/tests/${item.testId}/results/${item.submissionId}`}
                className="group flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/20 px-4 py-3.5 transition-all hover:border-primary/50 hover:bg-muted/40">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{item.testName}</span>

                    <span className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground">
                      v{item.version}
                    </span>

                    {item.hasNewerVersion && (
                      <span title={`Dostępna jest nowsza wersja tego testu (v${item.latestVersion}).`}
                        className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="h-3 w-3 shrink-0" />
                        Nowsza wersja (v{item.latestVersion})
                      </span>
                    )}

                    {!item.hasNewerVersion && item.status === "ARCHIWUM" && (
                      <span title="Ta wersja testu została przeniesiona do archiwum."
                        className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="h-3 w-3 shrink-0" />
                        Archiwalny
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>Ukończono: {formattedDate}</span>
                    {item.categories.length > 0 && (
                      <>
                        <span>·</span>
                        <span className="truncate">{item.categories.join(", ")}</span>
                      </>
                    )}
                  </div>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}