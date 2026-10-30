"use client";

import { ChevronsUpDown, Plus, Users, Wand2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import { DefaultQuestionLabels, DefaultQuestionType } from "@/data/tests-data";
import { ProfileDto } from "@/lib/validations/test";

interface TestDefaultsProps {
  defaultQuestionType: DefaultQuestionType;
  onDefaultQuestionTypeChange: (type: DefaultQuestionType) => void;
  defaultTargetedProfile: string;
  onDefaultTargetedProfileChange: (profile: string) => void;
  profiles: ProfileDto[];
  questionsCount: number;
  onAddQuestion: () => void;
  onCollapse: () => void;
}

export default function TestDefaults({defaultQuestionType, onDefaultQuestionTypeChange, defaultTargetedProfile, onDefaultTargetedProfileChange,
    profiles, questionsCount, onAddQuestion, onCollapse}: TestDefaultsProps) {
  const currentType = defaultQuestionType;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold uppercase tracking-wider text-foreground">KREATOR PYTAŃ</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Twórz różne rodzaje pytań, przypisuj do nich odpowiedzi oraz różne profile
        </p>
      </div>

      <Card className="sticky top-4 z-20 rounded-xl border border-border bg-card/95 shadow-md backdrop-blur-md">
        <CardContent className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            
            <div className="space-y-1.5">
              <Label htmlFor="default-question-type"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Wand2 className="h-3.5 w-3.5 text-primary" />
                Domyślny typ pytania
              </Label>
              <Select value={currentType}
                onValueChange={(val) => onDefaultQuestionTypeChange(val as DefaultQuestionType)}>
                <SelectTrigger id="default-question-type"
                  className="flex h-11 w-full items-center justify-between rounded-lg border-2 border-border/60 bg-muted/20 px-3.5 py-2 text-sm text-foreground transition-all duration-150 hover:border-border hover:bg-muted/40 hover:text-foreground data-[state=open]:border-primary data-[state=open]:bg-primary/10 data-[state=open]:text-primary data-[state=open]:ring-2 data-[state=open]:ring-primary/20 data-[state=open]:shadow-sm focus:outline-none">
                  <SelectValue>
                    {DefaultQuestionLabels[currentType]}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="rounded-lg border-2 border-border/60 bg-popover shadow-md">
                  {(
                    Object.entries(DefaultQuestionLabels) as [DefaultQuestionType,string][]).map(([key, label]) => (
                        <SelectItem key={key} value={key}
                        className="cursor-pointer rounded-md text-sm font-medium transition-colors hover:bg-muted/40 focus:bg-primary/10 focus:text-primary data-[state=checked]:bg-primary/10 data-[state=checked]:font-semibold data-[state=checked]:text-primary">
                            {label}
                        </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="default-question-profile"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Users className="h-3.5 w-3.5 text-primary" />
                Domyślny profil docelowy
              </Label>
              <Select value={defaultTargetedProfile} onValueChange={(val) => onDefaultTargetedProfileChange(val ?? "")}>
                <SelectTrigger id="default-question-profile"
                  className="flex h-11 w-full items-center justify-between rounded-lg border-2 border-border/60 bg-muted/20 px-3.5 py-2 text-sm text-foreground transition-all duration-150 hover:border-border hover:bg-muted/40 hover:text-foreground data-[state=open]:border-primary data-[state=open]:bg-primary/10 data-[state=open]:text-primary data-[state=open]:ring-2 data-[state=open]:ring-primary/20 data-[state=open]:shadow-sm focus:outline-none disabled:cursor-not-allowed disabled:opacity-50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-lg border-2 border-border/60 bg-popover shadow-md">
                  {profiles.map((p, idx) => {
                    const profileName = p.name?.trim();
                    return (
                      <SelectItem key={idx} value={p.name}
                        className="cursor-pointer rounded-md text-sm font-medium transition-colors hover:bg-muted/40 focus:bg-primary/10 focus:text-primary data-[state=checked]:bg-primary/10 data-[state=checked]:font-semibold data-[state=checked]:text-primary">
                        {profileName}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

          </div>

          <div className="flex items-center gap-2">
            {questionsCount > 1 && (
              <Button type="button" variant="outline" size="sm" onClick={onCollapse} className="h-11 transition-colors">
                <ChevronsUpDown className="mr-1.5 h-4 w-4" />
                Zwiń wszystkie
              </Button>
            )}

            <Button type="button" variant="outline" size="sm" onClick={onAddQuestion} className="h-11 transition-colors">
              <Plus className="mr-1.5 h-4 w-4" />
              Dodaj pytanie ({questionsCount})
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}