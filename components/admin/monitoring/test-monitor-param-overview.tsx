import { TestMonitoringContext } from "@/lib/services/test-monitoring";
import { Clock, MessageSquare, Star, Users } from "lucide-react";

type ParamOverview = Pick<TestMonitoringContext, "totalAttempts" | "avgDurationSec" | "avgRating" | "commentsCount">

interface TestMonitorParamOverviewProps {
    props: ParamOverview
}

function formatDuration(totalSeconds: number) {
  if (totalSeconds <= 0) return "0 s";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes} min ${seconds} s` : `${seconds} s`;
}

export default function TestMonitorParamOverview({props}: TestMonitorParamOverviewProps){
    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Users className="h-4 w-4 text-primary" />
                    <span>Podejścia</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{props.totalAttempts}</p>
            </div>

            <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-4 w-4 text-primary" />
                    <span>Średni czas</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{props.totalAttempts > 0 ? formatDuration(props.avgDurationSec) : "—"}</p>
            </div>

            <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Star className="h-4 w-4 text-primary" />
                    <span>Średnia ocena</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{props.avgRating !== null ? `${props.avgRating} / 5` : "—"}</p>
            </div>

            <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MessageSquare className="h-4 w-4 text-primary" />
                    <span>Komentarze</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{props.commentsCount}</p>
            </div>
        </div>
    )
}