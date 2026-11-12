"use client";

import { ArrowRight, FileText, HelpCircle, Layers, User, Users } from "lucide-react";
import { TakenTestContext } from "@/lib/services/grab-test";
import { Button } from "@/components/ui/button";

interface TestIntroProps {
  testContext: TakenTestContext;
  onStart: () => void;
}

export default function TestIntro({ testContext, onStart }: TestIntroProps) {
  const { name, description, authorName, categories, profiles, questions } = testContext;

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold uppercase tracking-wider text-foreground">{name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Zapoznaj się z informacjami o teście przed przystąpieniem do udzielania odpowiedzi.
          </p>
        </div>

        <div className="rounded-lg border-2 border-border/60 bg-muted/20 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <User className="h-4 w-4 text-primary" />
              <span>Autor: <strong className="text-foreground">{authorName}</strong></span>
            </div>

            <div className="flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-primary" />
              <span>Liczba pytań: <strong className="text-foreground">{questions.length}</strong></span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <FileText className="h-4 w-4 text-primary" />
              <span>Opis badania</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description?.trim() || "Brak dodatkowego opisu dla tego testu."}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-8 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" />
          <h2 className="text-base font-semibold text-foreground">Kategorie testu</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat.name} className="rounded-lg border-2 border-border/60 bg-muted/20 p-3.5 space-y-1">
              <p className="text-sm font-semibold text-foreground">{cat.name}</p>
              {cat.description && ( <p className="text-xs text-muted-foreground">{cat.description}</p>)}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border pt-8 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <h2 className="text-base font-semibold text-foreground">Badane profile psychologiczne</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {profiles.map((prof) => (
            <div key={prof.name} className="rounded-lg border-2 border-border/60 bg-muted/20 p-4 space-y-1">
              <p className="text-sm font-semibold text-foreground">{prof.name}</p>
              {prof.description && ( <p className="text-xs text-muted-foreground">{prof.description}</p>)}
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end border-t border-border pt-6">
        <Button type="button" onClick={onStart}>
          Dalej
          <ArrowRight className="ml-1.5 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}