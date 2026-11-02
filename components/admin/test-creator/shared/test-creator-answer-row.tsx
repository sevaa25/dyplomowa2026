"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProfileDto, TestDto } from "@/lib/validations/test";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";

interface TestCreationAnswerRowProps {
  questionIndex: number;
  answerIndex: number;
  handleAnswerRemoval: () => void;
  availableProfiles: ProfileDto[];
}

export default function TestCreatorAnswerRow({
  questionIndex,
  answerIndex,
  handleAnswerRemoval,
  availableProfiles,
}: TestCreationAnswerRowProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<TestDto>();
  const {
    fields: answerProfiles,
    append: addAnswerProfile,
    remove: removeAnswerProfile,
  } = useFieldArray({
    name: `questions.${questionIndex}.answers.${answerIndex}.profiles`,
  });
  const errorText =
    errors.questions?.[questionIndex]?.answers?.[answerIndex]?.text;

  const handleAddAnswerProfile = () => {
    addAnswerProfile({
      profile: availableProfiles[answerProfiles.length]?.name ?? "",
      weight: 0,
    });
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 items-center gap-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-background text-xs font-medium text-muted-foreground">
          {answerIndex + 1}
        </span>
        <div className="flex-1">
          <Input
            placeholder={`Odpowiedź ${answerIndex + 1}...`}
            className="h-9 text-sm"
            {...register(
              `questions.${questionIndex}.answers.${answerIndex}.text`
            )}
          />
          {errorText && (
            <p className="mt-1 text-xs font-medium text-destructive">
              {errorText.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        {answerProfiles.map((answerprof, apIndex) => (
          <div
            key={answerprof.id}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-2 py-1 text-xs shadow-2xs"
          >
            <select
              className="h-7 rounded-md border border-border/60 bg-muted/20 px-2 text-xs font-medium text-foreground transition-colors hover:border-border focus:border-primary focus:outline-none"
              {...register(
                `questions.${questionIndex}.answers.${answerIndex}.profiles.${apIndex}.profile`
              )}
            >
              {availableProfiles.map((prof, pIndex) => (
                <option key={pIndex} value={prof.name}>
                  {prof.name}
                </option>
              ))}
            </select>

            <span className="text-xs text-muted-foreground">Waga:</span>
            <Input
              type="number"
              className="h-7 w-14 px-1.5 text-center text-xs"
              {...register(
                `questions.${questionIndex}.answers.${answerIndex}.profiles.${apIndex}.weight`,
                { valueAsNumber: true }
              )}
            />

            {answerProfiles.length > 1 && (
              <button
                type="button"
                onClick={() => removeAnswerProfile(apIndex)}
                className="rounded p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                title="Usuń powiązanie profilu"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}

        {availableProfiles.length > answerProfiles.length && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 px-2.5 text-xs"
            onClick={handleAddAnswerProfile}
          >
            <Plus className="mr-1 h-3.5 w-3.5" />
            Profil
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          onClick={handleAnswerRemoval}
          title="Usuń odpowiedź"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}