"use client";

import { ProfileDto, TestDto } from "@/lib/validations/test";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Copy,
  GripVertical,
  Plus,
  Trash2,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import TestCreatorAnswerRow from "./test-creator-answer-row";
import { BaseUIEvent } from "@base-ui/react/types";
import { PointerEvent } from "react";

interface TestSortableQuestionProps {
  id: string;
  index: number;
  totalQuestions: number;
  isExpanded: boolean;
  profiles: ProfileDto[];
  onToggleExpand: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

export default function TestSortableQuestion({
  id,
  index,
  totalQuestions,
  isExpanded,
  profiles,
  onToggleExpand,
  onDuplicate,
  onRemove,
  onMoveUp,
  onMoveDown,
}: TestSortableQuestionProps) {
  const {
    register,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext<TestDto>();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });
  const questionText = useWatch({ name: `questions.${index}.text` });
  const {
    fields: answersList,
    append: addAnswer,
    remove: removeAnswer,
  } = useFieldArray({ name: `questions.${index}.answers` });

  const style = { transform: CSS.Transform.toString(transform), transition };
  const questionError = errors.questions?.[index];

  const handleReverseWeights = () => {
    const currentAnswers = getValues(`questions.${index}.answers`) || [];
    if (currentAnswers.length < 2) return;

    const reversed = [...currentAnswers].reverse().map((a) => a.profiles);
    reversed.forEach((profileLinks, answerIdx) => {
      setValue(
        `questions.${index}.answers.${answerIdx}.profiles`,
        profileLinks,
        { shouldDirty: true }
      );
    });
    toast.add({ type: "success", description: "Odwrócono punktację skali" });
  };

  const addEmptyAnswer = () => {
    addAnswer({
      text: "",
      profiles: [{ profile: profiles?.[0]?.name ?? "", weight: 0 }],
    });
  };

  const handleDragStart = (e: BaseUIEvent<PointerEvent<HTMLButtonElement>>) => {
    if (isExpanded) onToggleExpand();
    listeners?.onPointerDown?.(e);
  };

  const questionInputId = `question-text-${id}`;
  const descInputId = `question-desc-${id}`;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-lg border-2 transition-all duration-150",
        isExpanded
          ? "border-primary/60 bg-muted/20 ring-2 ring-primary/10 shadow-sm"
          : "border-border/60 bg-muted/20 hover:border-border hover:bg-muted/30",
        questionError && "border-destructive/70",
        isDragging &&
          "z-30 border-primary bg-primary/10 opacity-90 shadow-md ring-2 ring-primary/20"
      )}
    >
      <div className="flex items-center justify-between gap-2 px-3.5 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 cursor-grab touch-none rounded text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
            title="Przeciągnij, aby zmienić kolejność"
            {...attributes}
            {...listeners}
            onPointerDown={(e) => handleDragStart(e)}
          >
            <GripVertical className="h-4 w-4" />
          </Button>

          <span
            className={cn(
              "flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full border px-1.5 text-xs font-semibold transition-colors",
              isExpanded
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground"
            )}
          >
            {index + 1}
          </span>

          <button
            type="button"
            onClick={onToggleExpand}
            className="flex min-w-0 flex-1 items-center gap-2 text-left focus:outline-none"
          >
            <span
              className={cn(
                "truncate text-sm transition-colors",
                questionText
                  ? "font-medium text-foreground"
                  : "italic text-muted-foreground"
              )}
            >
              {questionText ||
                "Nowe pytanie (kliknij, aby uzupełnić treść)..."}
            </span>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <div className="hidden items-center sm:flex">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              disabled={index === 0}
              onClick={onMoveUp}
              title="Przesuń wyżej"
            >
              <ChevronUp className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              disabled={index === totalQuestions - 1}
              onClick={onMoveDown}
              title="Przesuń niżej"
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={onDuplicate}
            title="Duplikuj pytanie"
          >
            <Copy className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
            onClick={onRemove}
            title="Usuń pytanie"
          >
            <Trash2 className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant={isExpanded ? "outline" : "ghost"}
            size="sm"
            onClick={onToggleExpand}
            className={cn(
              "ml-1 h-8 text-xs",
              isExpanded && "border-primary/40 bg-primary/10 text-primary"
            )}
          >
            {isExpanded ? "Zwiń" : "Edytuj"}
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-6 border-t border-border bg-background/50 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-12">
            <div className="space-y-1.5 sm:col-span-7">
              <Label htmlFor={questionInputId} className="text-xs">
                Treść pytania #{index + 1}
              </Label>
              <Input
                id={questionInputId}
                placeholder="Wpisz treść pytania..."
                {...register(`questions.${index}.text`)}
              />
              {questionError?.text && (
                <p className="text-xs font-medium text-destructive">
                  {questionError.text.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-5">
              <Label htmlFor={descInputId} className="text-xs">
                Opis / wskazówka (nieobowiązkowo)
              </Label>
              <Input
                id={descInputId}
                placeholder="np. Zaznacz pierwszą odpowiedź..."
                {...register(`questions.${index}.description`)}
              />
            </div>
          </div>

          <div className="border-t border-border pt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-foreground">
                  Skalowanie oraz profilowanie odpowiedzi ({answersList.length})
                </h4>
                <p className="text-xs text-muted-foreground">
                  Przypisz wagi punktowe dla wyznaczonych profili psychologicznych.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleReverseWeights}
                  title="Odwróć kolejność wag"
                >
                  <ArrowUpDown className="mr-1.5 h-3.5 w-3.5" />
                  Odwróć wagi skali
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addEmptyAnswer}
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  Dodaj odpowiedź
                </Button>
              </div>
            </div>

            <div className="space-y-2.5">
              {answersList.map((ansField, answerIdx) => (
                <TestCreatorAnswerRow
                  key={ansField.id}
                  questionIndex={index}
                  answerIndex={answerIdx}
                  handleAnswerRemoval={() => removeAnswer(answerIdx)}
                  availableProfiles={profiles}
                />
              ))}
            </div>

            {questionError?.answers?.root && (
              <p className="text-xs font-medium text-destructive">
                {questionError.answers.root.message}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}