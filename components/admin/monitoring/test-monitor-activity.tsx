import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { TestMonitoringContext } from "@/lib/services/test-monitoring";

type MonitorActivity = Pick<TestMonitoringContext, "dailyActivity">

interface TestMonitorActivityProps {
    props: MonitorActivity
}

export default function TestMonitorActivity({props}: TestMonitorActivityProps){
    const maxDailyCount = Math.max(...props.dailyActivity.map((d) => d.count), 1);

    return (
        <div className="rounded-lg border border-border bg-card p-4 space-y-4">
            <div>
                <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">Aktywność (ostatnie 14 dni)</h3>
                </div>
            </div>

            <div className="flex h-36 items-end gap-1.5 pt-4">
                {props.dailyActivity.map((day, idx) => {
                    const heightPercent = day.count > 0 ? Math.max(12, Math.round((day.count / maxDailyCount) * 100)) : 4;

                    return (
                    <div key={day.dateKey} className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                        title={`${day.label}: ${day.count} podejść`}>
                        <span className="text-[10px] font-mono text-muted-foreground">{day.count > 0 ? day.count : ""}</span>
                        <div className="flex h-24 w-full items-end">
                            <div className={cn("w-full rounded-t-sm transition-all", day.count > 0 ? "bg-primary" : "bg-muted")} style={{ height: `${heightPercent}%` }}/>
                        </div>
                        <span className="text-[9px] text-muted-foreground">{idx % 3 === 0 || idx === props.dailyActivity.length - 1 ? day.label : ""}</span>
                    </div>
                    );
                })}
            </div>
        </div>
    )
}