"use client";

import { TestMonitoringContext } from "@/lib/services/test-monitoring";
import TestMonitorHeader from "./monitoring/test-monitor-header";
import TestMonitorParamOverview from "./monitoring/test-monitor-param-overview";
import TestMonitorFooter from "./monitoring/test-monitor-footer";
import TestMonitorActivity from "./monitoring/test-monitor-activity";
import TestMonitorRating from "./monitoring/test-monitor-rating";
import TestMonitorProfiles from "./monitoring/test-monitor-profiles";
import TestMonitorQuestions from "./monitoring/test-monitor-questions";

interface TestMonitoringProps {
  stats: TestMonitoringContext;
}

export default function TestMonitoring({ stats }: TestMonitoringProps) {
  const { totalAttempts } = stats;

  return (
    <div className="mx-auto w-full max-w-4xl rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8 space-y-6">
      <TestMonitorHeader props={stats}/>
      <TestMonitorParamOverview props={stats}/>
      
      {totalAttempts === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 p-10 text-center space-y-1">
          <p className="text-sm font-semibold text-foreground">Brak ukończonych podejść</p>
          <p className="text-xs text-muted-foreground">Statystyka pojawia się automatycznie po pierwszym rozwiązaniu testu.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 border-t border-border pt-6 md:grid-cols-2">
            <TestMonitorActivity props={stats}/>
            <TestMonitorRating props={stats}/>
          </div>
          <TestMonitorProfiles props={stats}/>
          <TestMonitorQuestions props={stats}/> 
        </>
      )}
      <TestMonitorFooter props={stats}/>
    </div>
  );
}