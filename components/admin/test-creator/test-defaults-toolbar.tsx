"use client";

import { Plus, Users, Wand2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DefaultQuestionLabels, DefaultQuestionType } from "@/data/tests-data";
import { ProfileDto } from "@/lib/validations/test";

interface TestDefaultsProps {
  defaultQuestionType: DefaultQuestionType;
  setDefaultQuestionType: (type: DefaultQuestionType) => void;
  defaultTargetedProfile: string;
  setDefaultTargetedProfile: (profile: string) => void;
  profiles: ProfileDto[];
  questionsCount: number;
  onAddQuestion: () => void;
}

export default function TestDefaults({
  defaultQuestionType,
  setDefaultQuestionType,
  defaultTargetedProfile,
  setDefaultTargetedProfile,
  profiles,
  questionsCount,
  onAddQuestion,
}: TestDefaultsProps) {
  const currentType = defaultQuestionType;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold uppercase tracking-wider text-foreground">
          KREATOR PYTAŃ
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Twórz różne rodzaje pytań, przypisuj do nich odpowiedzi oraz różne profile.
        </p>
      </div>

      <div className="sticky top-4 z-20 rounded-lg border border-border bg-card/95 p-4 shadow-sm backdrop-blur-md">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="default-question-type"
                className="flex items-center gap-1.5 text-xs font-medium text-foreground"
              >
                <Wand2 className="h-4 w-4 text-primary" />
                Domyślny typ pytania
              </Label>
              <Select
                value={currentType}
                onValueChange={(val) =>
                  setDefaultQuestionType(val as DefaultQuestionType)
                }
              >
                <SelectTrigger
                  id="default-question-type"
                  className="flex h-10 w-full items-center justify-between rounded-lg border-2 border-border/60 bg-muted/20 px-3.5 py-2 text-sm text-foreground transition-all duration-150 hover:border-border hover:bg-muted/40 hover:text-foreground data-[state=open]:border-primary data-[state=open]:bg-primary/10 data-[state=open]:text-primary data-[state=open]:ring-2 data-[state=open]:ring-primary/20 data-[state=open]:shadow-sm focus:outline-none"
                >
                  <SelectValue>
                    {DefaultQuestionLabels[currentType]}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="rounded-lg border-2 border-border/60 bg-popover shadow-md">
                  {(
                    Object.entries(DefaultQuestionLabels) as [
                      DefaultQuestionType,
                      string,
                    ][]
                  ).map(([key, label]) => (
                    <SelectItem
                      key={key}
                      value={key}
                      className="cursor-pointer rounded-md text-sm font-medium transition-colors hover:bg-muted/40 focus:bg-primary/10 focus:text-primary data-[state=checked]:bg-primary/10 data-[state=checked]:font-semibold data-[state=checked]:text-primary"
                    >
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="default-question-profile"
                className="flex items-center gap-1.5 text-xs font-medium text-foreground"
              >
                <Users className="h-4 w-4 text-primary" />
                Domyślny profil docelowy
              </Label>
              <Select
                value={defaultTargetedProfile}
                onValueChange={(val) => setDefaultTargetedProfile(val ?? "")}
              >
                <SelectTrigger
                  id="default-question-profile"
                  className="flex h-10 w-full items-center justify-between rounded-lg border-2 border-border/60 bg-muted/20 px-3.5 py-2 text-sm text-foreground transition-all duration-150 hover:border-border hover:bg-muted/40 hover:text-foreground data-[state=open]:border-primary data-[state=open]:bg-primary/10 data-[state=open]:text-primary data-[state=open]:ring-2 data-[state=open]:ring-primary/20 data-[state=open]:shadow-sm focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-lg border-2 border-border/60 bg-popover shadow-md">
                  {profiles.map((prof, pIndex) => {
                    const profileName = prof.name?.trim();
                    return (
                      <SelectItem
                        key={pIndex}
                        value={prof.name}
                        className="cursor-pointer rounded-md text-sm font-medium transition-colors hover:bg-muted/40 focus:bg-primary/10 focus:text-primary data-[state=checked]:bg-primary/10 data-[state=checked]:font-semibold data-[state=checked]:text-primary"
                      >
                        {profileName}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAddQuestion}
              className="h-10 w-full sm:w-auto"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Dodaj pytanie ({questionsCount})
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}