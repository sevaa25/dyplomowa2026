import { BarChart3, CheckCircle2, Layers, MessageSquare, Star } from "lucide-react";
import { UserProfileContext } from "@/lib/services/profile";

interface ProfileStatsProps {
  stats: UserProfileContext["stats"];
}

export default function ProfileStats({ stats }: ProfileStatsProps) {
  const { totalAttempts, uniqueTestsCount, commentsCount, ratingsCount, favoriteCategories } = stats;

  return (
    <div className="border-t border-border pt-6 space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h2 className="text-base font-semibold text-foreground">Aktywności użytkownika</h2>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Podsumowanie aktywności użytkownika na platformie.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <span>Podejścia</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalAttempts}</p>
          <p className="text-[11px] text-muted-foreground">ukończonych testów</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Layers className="h-4 w-4 text-primary" />
            <span>Unikalne testy</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{uniqueTestsCount}</p>
          <p className="text-[11px] text-muted-foreground">różnych badań</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Star className="h-4 w-4 text-primary" />
            <span>Oceny</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{ratingsCount}</p>
          <p className="text-[11px] text-muted-foreground">ocenionych podejść</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MessageSquare className="h-4 w-4 text-primary" />
            <span>Forum</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{commentsCount}</p>
          <p className="text-[11px] text-muted-foreground">dodanych komentarzy</p>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-4 space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Ulubione kategorie testów</h3>

        {favoriteCategories.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Brak danych — użytkownik nie ukończył jeszcze żadnego testu.
          </p>
        ) : (
          <div className="space-y-2.5">
            {favoriteCategories.map((cat) => (
              <div key={cat.name} className="space-y-1 text-xs">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium text-foreground">{cat.name}</span>
                  <span className="font-mono text-muted-foreground">{cat.count} ({cat.percent}%)</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${cat.percent}%` }}/>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}