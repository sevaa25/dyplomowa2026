import { TestMonitoringContext } from "@/lib/services/test-monitoring";
import { FileText, ShieldCheck } from "lucide-react";

type MonitorHeader = Pick<TestMonitoringContext, "name" | "version" | "status" | "categories" | "questionsCount">

interface TestMonitorProps {
    props: MonitorHeader
}



export default function TestMonitorHeader({props}: TestMonitorProps){
    return (
        <div className="space-y-4">
        <div className="text-center">
          <h1 className="text-xl font-bold uppercase tracking-wider text-foreground">MONITORING TESTU</h1>
          <p className="mt-1 text-sm text-muted-foreground">Zagregowane statystyki przebiegu badania</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h2 className="text-base font-bold text-foreground">{props.name}</h2>
              <span className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                v{props.version} · {props.status}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Dane zanonimizowane
            </span>
          </div>

          {props.categories.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
              <div className="flex flex-wrap gap-1.5">
                {props.categories.map((cat) => (
                  <span key={cat} className="inline-flex items-center rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {cat}
                  </span>
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                Liczba pytań: <strong className="text-foreground">{props.questionsCount}</strong>
              </span>
            </div>
          )}
        </div>
      </div>
    )
}