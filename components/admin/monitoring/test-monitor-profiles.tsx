import { TestMonitoringContext } from "@/lib/services/test-monitoring"
import { BarChart3 } from "lucide-react"

type MonitorProfiles = Pick<TestMonitoringContext, "profileStats">

interface TestMonitorProfilesProps{
    props: MonitorProfiles
}

export default function TestMonitorProfiles({props}: TestMonitorProfilesProps){
    return(
        <div className="border-t border-border pt-6 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  <h2 className="text-base font-semibold text-foreground">Rozkład wyników w profilach</h2>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">Średni wynik dla każdego z profili</p>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4 space-y-5">
              {props.profileStats.map((prof) => (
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
    )
}