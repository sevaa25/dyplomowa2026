import { Button } from "@/components/ui/button";
import { TestMonitoringContext } from "@/lib/services/test-monitoring";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";
import { useState } from "react";

type MonitorQuestions = Pick<TestMonitoringContext, "questionStats">

interface TestMonitorQuestionsProps{
    props: MonitorQuestions
}

export default function TestMonitorQuestions({props}: TestMonitorQuestionsProps){
    const [openQuestions, setOpenQuestions] = useState<Set<string>>(() => new Set(props.questionStats[0] ? [props.questionStats[0].id] : []));
    const allExpanded = props.questionStats.length > 0 && openQuestions.size === props.questionStats.length;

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
        else setOpenQuestions(new Set(props.questionStats.map((q) => q.id)));
    };

    return(
        <div className="border-t border-border pt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-primary" />
                  <h2 className="text-base font-semibold text-foreground">Rozkład odpowiedzi w pytaniach ({props.questionStats.length})</h2>
                </div>
              </div>

              <Button type="button" variant="outline" size="sm" onClick={toggleAllQuestions}>
                {allExpanded ? "Zwiń wszystkie" : "Rozwiń wszystkie"}
              </Button>
            </div>

            <div className="space-y-2.5">
              {props.questionStats.map((q) => {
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
    )
}