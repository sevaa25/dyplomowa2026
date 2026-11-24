"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, BarChart3, ChevronDown, ChevronUp, Clock, FileText, HelpCircle, MessageSquare, ShieldCheck, Star, Users} from "lucide-react";
import { TestMonitoringContext } from "@/lib/services/test-monitoring";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TestMonitoringProps {
  stats: TestMonitoringContext;
}

function formatDuration(totalSeconds: number) {
  if (totalSeconds <= 0) return "0 s";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes} min ${seconds} s` : `${seconds} s`;
}

export default function TestMonitoring({ stats }: TestMonitoringProps) {
  const { testId, name, status, version, categories, questionsCount, totalAttempts, avgDurationSec, avgRating,  commentsCount, 
    dailyActivity, ratingDistribution, profileStats, questionStats} = stats;
  const [openQuestions, setOpenQuestions] = useState<Set<string>>(() => new Set(questionStats[0] ? [questionStats[0].id] : []));
  const maxDailyCount = Math.max(...dailyActivity.map((d) => d.count), 1);
  const allExpanded = questionStats.length > 0 && openQuestions.size === questionStats.length;
  const toggleQuestion = (id: string) => {
    setOpenQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllQuestions = () => {
    if (allExpanded) setOpenQuestions(new Set());
    else setOpenQuestions(new Set(questionStats.map((q) => q.id)));
  };

  return (
    <div className="mx-auto w-full max-w-4xl rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8 space-y-6">
      <div className="space-y-4">
        <div className="text-center">
          <h1 className="text-xl font-bold uppercase tracking-wider text-foreground">MONITORING TESTU</h1>
          <p className="mt-1 text-sm text-muted-foreground">Zagregowane statystyki przebiegu badania</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h2 className="text-base font-bold text-foreground">{name}</h2>
              <span className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                v{version} · {status}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Dane zanonimizowane
            </span>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <span key={cat} className="inline-flex items-center rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {cat}
                  </span>
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                Liczba pytań: <strong className="text-foreground">{questionsCount}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Users className="h-4 w-4 text-primary" />
            <span>Podejścia</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalAttempts}</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-4 w-4 text-primary" />
            <span>Średni czas</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalAttempts > 0 ? formatDuration(avgDurationSec) : "—"}</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Star className="h-4 w-4 text-primary" />
            <span>Średnia ocena</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{avgRating !== null ? `${avgRating} / 5` : "—"}</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MessageSquare className="h-4 w-4 text-primary" />
            <span>Komentarze</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{commentsCount}</p>
        </div>
      </div>

      {totalAttempts === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 p-10 text-center space-y-1">
          <p className="text-sm font-semibold text-foreground">Brak ukończonych podejść</p>
          <p className="text-xs text-muted-foreground">Statystyka pojawia się automatycznie po pierwszym rozwiązaniu testu.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 border-t border-border pt-6 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-4 space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold text-foreground">Aktywność (ostatnie 14 dni)</h3>
                </div>
              </div>

              <div className="flex h-36 items-end gap-1.5 pt-4">
                {dailyActivity.map((day, idx) => {
                  const heightPercent = day.count > 0 ? Math.max(12, Math.round((day.count / maxDailyCount) * 100)) : 4;

                  return (
                    <div key={day.dateKey} className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                      title={`${day.label}: ${day.count} podejść`}>
                      <span className="text-[10px] font-mono text-muted-foreground">{day.count > 0 ? day.count : ""}</span>
                      <div className="flex h-24 w-full items-end">
                        <div className={cn("w-full rounded-t-sm transition-all", day.count > 0 ? "bg-primary" : "bg-muted")}
                          style={{ height: `${heightPercent}%` }}/>
                      </div>
                      <span className="text-[9px] text-muted-foreground">{idx % 3 === 0 || idx === dailyActivity.length - 1 ? day.label : ""}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4 space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold text-foreground">Rozkład ocen</h3>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                {ratingDistribution.map((bucket) => (
                  <div key={bucket.star} className="flex items-center gap-3 text-xs">
                    <span className="flex w-8 shrink-0 items-center gap-1 font-mono font-semibold text-foreground">
                      {bucket.star}
                      <Star className="h-3 w-3 fill-primary text-primary" />
                    </span>

                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${bucket.percent}%` }}/>
                    </div>

                    <span className="w-16 shrink-0 text-right font-mono text-muted-foreground">
                      {bucket.count} ({bucket.percent}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-6 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  <h2 className="text-base font-semibold text-foreground">Rozkład wyników w profilach</h2>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Średni wynik dla każdego z profili
                </p>
              </div>

            </div>

            <div className="rounded-lg border border-border bg-card p-4 space-y-5">
              {profileStats.map((prof) => (
                <div key={prof.profileId} className="space-y-3 border-b border-border/60 pb-5 last:border-b-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">{prof.name}</h3>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono font-semibold text-primary">
                        śr. {prof.avgPercent}% ({prof.avgPoints} pkt)
                      </span>
                    </div>
                  </div>

                  <div className="relative h-2.5 w-full rounded-full bg-muted">
                    <div className="absolute top-0 h-full rounded-full bg-primary/35"
                      style={{left: `${prof.minPercent}%`, width: `${Math.max(2, prof.maxPercent - prof.minPercent)}%`}}/>
                    <div className="absolute -top-1 h-4.5 w-0.5 rounded-full bg-foreground"
                      style={{ left: `${prof.avgPercent}%` }} title={`Średnia: ${prof.avgPercent}%`}/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-primary" />
                  <h2 className="text-base font-semibold text-foreground">Rozkład odpowiedzi w pytaniach ({questionStats.length})</h2>
                </div>
              </div>

              <Button type="button" variant="outline" size="sm" onClick={toggleAllQuestions}>
                {allExpanded ? "Zwiń wszystkie" : "Rozwiń wszystkie"}
              </Button>
            </div>

            <div className="space-y-2.5">
              {questionStats.map((q) => {
                const isOpen = openQuestions.has(q.id);

                return (
                  <div key={q.id} className="rounded-lg border border-border bg-muted/20 overflow-hidden">
                    <button type="button" onClick={() => toggleQuestion(q.id)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full border border-border bg-background px-1.5 text-xs font-semibold text-muted-foreground">
                          {q.order}
                        </span>
                        <span className="truncate text-sm font-medium text-foreground">{q.text}</span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                        <span className="hidden sm:inline">{q.totalResponses} odp.</span>
                        {isOpen ? ( <ChevronUp className="h-4 w-4" />) : (<ChevronDown className="h-4 w-4" />)}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-border bg-card p-4 space-y-2.5">
                        {q.answers.map((ans) => (
                          <div key={ans.id} className="space-y-1 text-xs">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-foreground">{ans.text}</span>
                              <span className="shrink-0 font-mono text-muted-foreground">{ans.count} ({ans.percent}%)</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${ans.percent}%`}}/>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <Button variant="outline">
          <Link href="/monitoring" className="flex items-center">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Wróć do listy monitoringu
          </Link>
        </Button>

        <Button variant="outline">
          <Link href={`/tests/${testId}/forum`} className="flex items-center">
            <MessageSquare className="mr-1.5 h-4 w-4" />
            Forum testu
          </Link>
        </Button>
      </div>
    </div>
  );
}