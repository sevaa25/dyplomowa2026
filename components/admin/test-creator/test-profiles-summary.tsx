"use client";

import { useMemo } from "react";
import { BarChart3 } from "lucide-react";
import { ProfileDto, QuestionDto } from "@/lib/validations/test";
import { cn } from "@/lib/utils";

interface TestProfilesSummaryProps {
  profiles: ProfileDto[];
  questions: QuestionDto[];
}

export default function TestProfilesSummary({profiles, questions}: TestProfilesSummaryProps) {
  const { stats, maxSpanAcrossProfiles } = useMemo(() => {

    const computed = profiles.map((prof) => {
      const targetKey = (prof.name).trim().toLowerCase();
      let linkedQuestionsCount = 0;
      let minPossiblePoints = 0;
      let maxPossiblePoints = 0;

      questions.forEach((q) => {
        const hasLinkInQuestion = q.answers.some((a) => a.profiles.some((p) => (p.profile).trim().toLowerCase() === targetKey));

        if (!hasLinkInQuestion) return;

        linkedQuestionsCount++;

        const weightsInQuestion = q.answers.map((a) => {
          const match = a.profiles.find((p) => (p.profile).trim().toLowerCase() === targetKey);
          return match ? Number(match.weight) : 0;
        });

        if (weightsInQuestion.length > 0) {
          minPossiblePoints += Math.min(...weightsInQuestion);
          maxPossiblePoints += Math.max(...weightsInQuestion);
        }
      });

      const pointSpan = Math.max(0, maxPossiblePoints - minPossiblePoints);
      const coveragePercent = questions.length > 0 ? Math.round((linkedQuestionsCount / questions.length) * 100) : 0;

      return {
        name: prof.name,
        description: prof.description,
        linkedQuestionsCount,
        coveragePercent,
        minPossiblePoints,
        maxPossiblePoints,
        pointSpan,
      };
    });

    const highestSpan = Math.max(...computed.map((s) => s.pointSpan), 1);

    return {
      stats: computed,
      maxSpanAcrossProfiles: highestSpan,
    };
  }, [profiles, questions]);

  return (
    <div className="border-t border-border pt-8 space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold text-foreground">Możliwości profilowania testu</h3>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">Zestawienie badanych profili, udziału pytań oraz możliwej rozpiętości punktowej.</p>
      </div>

      <div className="rounded-lg border-2 border-border/60 bg-muted/20 p-5 space-y-5">
        {stats.map((stat, idx) => {
          const barWidthPercent = stat.pointSpan > 0 ? Math.max(6, Math.round((stat.pointSpan / maxSpanAcrossProfiles) * 100)) : 0;
          const isUnlinked = stat.linkedQuestionsCount === 0;

          return (
            <div key={idx} className="space-y-2 border-b border-border/60 pb-4 last:border-b-0 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="text-sm font-semibold text-foreground">{stat.name}</span>
                  {stat.description && (
                    <p className="text-xs text-muted-foreground">{stat.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="text-muted-foreground">
                    Pokrycie:{" "}
                    <strong className="text-foreground">
                      {stat.linkedQuestionsCount}/{questions.length} pytań (
                      {stat.coveragePercent}%)
                    </strong>
                  </span>
                  <span className="rounded-md border border-border bg-background px-2 py-0.5 font-mono font-semibold text-foreground">
                    od {stat.minPossiblePoints} do {stat.maxPossiblePoints} pkt
                  </span>
                </div>
              </div>

              <div className="h-3 w-full overflow-hidden rounded-full border border-border/60 bg-background">
                <div className={cn("h-full rounded-full transition-all",
                    isUnlinked ? "bg-destructive/40" : "bg-primary")} style={{ width: `${barWidthPercent}%` }}/>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}