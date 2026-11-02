"use client";

import { useFormContext, FieldArrayWithId, useWatch } from "react-hook-form";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ListOrdered, Plus } from "lucide-react";
import { TestDto, QuestionDto } from "@/lib/validations/test";
import TestSortableQuestion from "./shared/test-sortable-question";
import { Button } from "@/components/ui/button";

interface TestQuestionsArrayProps {
  questionsList: FieldArrayWithId<TestDto, "questions", "id">[];
  expandedIndex: number | null;
  setExpandedIndex: (
    index: number | null | ((prev: number | null) => number | null)
  ) => void;
  move: (from: number, to: number) => void;
  removeQuestion: (index: number) => void;
  insertQuestion: (index: number, value: QuestionDto) => void;
  onAddQuestion: () => void;
}

export function TestQuestionsArray({
  questionsList,
  expandedIndex,
  setExpandedIndex,
  move,
  removeQuestion,
  insertQuestion,
  onAddQuestion,
}: TestQuestionsArrayProps) {
  const {
    getValues,
    formState: { errors },
  } = useFormContext<TestDto>();
  const availableProfiles =
    useWatch({ name: "profiles", defaultValue: [] }) ?? [];
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = () => {
    setExpandedIndex(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = questionsList.findIndex((f) => f.id === active.id);
    const newIndex = questionsList.findIndex((f) => f.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      move(oldIndex, newIndex);
      if (expandedIndex === oldIndex) setExpandedIndex(newIndex);
      else if (expandedIndex !== null) setExpandedIndex(null);
    }
  };

  const handleDuplicateQuestion = (index: number) => {
    const sourceQuestion = getValues(`questions.${index}`);
    const cloned: QuestionDto = structuredClone(sourceQuestion);
    cloned.text = `${cloned.text} (Kopia)`.trim();
    insertQuestion(index + 1, cloned);
    setExpandedIndex(index + 1);
  };

  const handleRemoveQuestion = (index: number) => {
    removeQuestion(index);
    if (expandedIndex === index) setExpandedIndex(null);
  };

  const handleMoveQuestionUp = (index: number) => {
    if (index > 0) {
      move(index, index - 1);
      setExpandedIndex(index - 1);
    }
  };

  const handleMoveQuestionDown = (index: number) => {
    if (index < questionsList.length - 1) {
      move(index, index + 1);
      setExpandedIndex(index + 1);
    }
  };

  return (
    <div className="border-t border-border pt-8 space-y-4">
      <div className="flex flex-row items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ListOrdered className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Pytania testowe ({questionsList.length})
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Przeciągaj karty, aby zmienić kolejność pytań, lub rozwiń wybrane pytanie, by edytować jego wagi.
          </p>
        </div>

        {questionsList.length > 1 && expandedIndex !== null && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setExpandedIndex(null)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Zwiń otwarte
          </Button>
        )}
      </div>

      {questionsList.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border/60 bg-muted/20 px-6 py-14 text-center">
          <p className="text-sm font-semibold text-foreground">
            Brak pytań w teście
          </p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            Wybierz domyślny szablon pytania powyżej i kliknij „Dodaj pytanie”, aby rozpocząć.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAddQuestion}
            className="mt-4"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Dodaj pierwsze pytanie
          </Button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={questionsList.map((f) => f.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {questionsList.map((field, index) => (
                <TestSortableQuestion
                  key={field.id}
                  id={field.id}
                  index={index}
                  totalQuestions={questionsList.length}
                  isExpanded={expandedIndex === index}
                  profiles={availableProfiles}
                  onToggleExpand={() =>
                    setExpandedIndex((prev) => (prev === index ? null : index))
                  }
                  onDuplicate={() => handleDuplicateQuestion(index)}
                  onRemove={() => handleRemoveQuestion(index)}
                  onMoveUp={() => handleMoveQuestionUp(index)}
                  onMoveDown={() => handleMoveQuestionDown(index)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {errors.questions?.root && (
        <p className="text-xs font-medium text-destructive">
          {errors.questions.root.message}
        </p>
      )}
    </div>
  );
}