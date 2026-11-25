import { TestMonitoringContext } from "@/lib/services/test-monitoring"
import { Star } from "lucide-react"

type MonitorRating = Pick<TestMonitoringContext, "ratingDistribution">

interface TestMonitorRatingProps{
    props: MonitorRating
}

export default function TestMonitorRating({props}: TestMonitorRatingProps){
    return(
        <div className="rounded-lg border border-border bg-card p-4 space-y-4">
            <div>
                <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">Rozkład ocen</h3>
                </div>
            </div>

            <div className="space-y-2.5 pt-1">
                {props.ratingDistribution.map((bucket) => (
                    <div key={bucket.star} className="flex items-center gap-3 text-xs">
                        <span className="flex w-8 shrink-0 items-center gap-1 font-mono font-semibold text-foreground">
                            {bucket.star}
                            <Star className="h-3 w-3 fill-primary text-primary" />
                        </span>

                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${bucket.percent}%` }}/>
                        </div>

                        <span className="w-16 shrink-0 text-right font-mono text-muted-foreground">{bucket.count} ({bucket.percent}%)</span>
                    </div>
                ))}
            </div>
        </div>
    )
}