"use client";

import { useState, useTransition } from "react";
import { Star } from "lucide-react";
import { rateSubmission } from "@/actions/submission";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface TestRatingProps {
  submissionId: string;
  initialRating: number | null;
}

const STARS: number[] = [1, 2, 3, 4, 5];

export default function TestRating({ submissionId, initialRating }: TestRatingProps) {
  const [rating, setRating] = useState<number>(initialRating ?? 0);
  const [hovered, setHovered] = useState<number>(0);
  const [isPending, startTransition] = useTransition();
  const activeValue = hovered || rating;
  const handleSelect = (value: number) => {
    const previous = rating;

    setRating(value);
    startTransition(async () => {
      const result = await rateSubmission({ submissionId, rating: value });
      if (!result.success) {
        setRating(previous);
        toast.add({ type: "error", description: result.error });
        return;
      }

      toast.add({ type: "success", description: `Zapisano ocenę: ${value}/5.` });
    });
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Oceń ten test</h3>
        <p className="text-xs text-muted-foreground">
          {rating > 0 ? `Ocena: ${rating} z 5. Możesz ją zmienić w dowolnym momencie.` : "Jak oceniasz trafność tego testu?"}
        </p>
      </div>

      <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
        {STARS.map((star) => (
          <button key={star} type="button" disabled={isPending} onMouseEnter={() => setHovered(star)} onClick={() => handleSelect(star)}
            aria-label={`${star}`} className="rounded-md p-1 transition-transform hover:scale-110 disabled:opacity-50">
            <Star className={cn("h-6 w-6 transition-colors", star <= activeValue ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")}/>
          </button>
        ))}
      </div>
    </div>
  );
}