"use client";

import { useFormContext, FieldArrayWithId, useWatch } from "react-hook-form";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { TestDto, QuestionDto } from "@/lib/validations/test";
import TestSortableQuestion from "./shared/test-sortable-question";
import { Button } from "@/components/ui/button";

interface TestQuestionsArrayProps {
  questionsList: FieldArrayWithId<TestDto, "questions", "id">[];
  expandedIndex: number | null;
  setExpandedIndex: (index: number | null | ((prev: number | null) => number | null)) => void;
  move: (from: number, to: number) => void;
  removeQuestion: (index: number) => void;
  insertQuestion: (index: number, value: QuestionDto) => void;
  onAddQuestion: () => void;
}

export function TestQuestionsArray({ questionsList, expandedIndex, setExpandedIndex, move, removeQuestion, insertQuestion, onAddQuestion}: TestQuestionsArrayProps) {
  const { getValues } = useFormContext<TestDto>();
  const availableProfiles = useWatch({name: "profiles", defaultValue: []}) ?? [];
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates}));
  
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
  }

  const handleMoveQuestionUp = (index: number) => {
    if (index > 0) {
      move(index, index - 1);
      setExpandedIndex(index - 1);
    }
  }

  const handleMoveQuestionDown = (index: number) => {
    if (index < questionsList.length - 1) {
      move(index, index + 1);
      setExpandedIndex(index + 1);
    }
  }

  if (questionsList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <p className="text-base font-semibold">Brak pytań w teście</p>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          Wybierz szablon pytania i kliknij „Dodaj pytanie”, aby rozpocząć.
        </p>
        <Button type="button" onClick={onAddQuestion} className="mt-4">
          <Plus className="mr-1.5 h-4 w-4" />
          Dodaj pierwsze pytanie
        </Button>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={questionsList.map((f) => f.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {questionsList.map((field, index) => (
            <TestSortableQuestion key={field.id} id={field.id} index={index} totalQuestions={questionsList.length}
              isExpanded={expandedIndex === index} profiles={availableProfiles}
              onToggleExpand={() => setExpandedIndex((prev) => (prev === index ? null : index))}
              onDuplicate={() => handleDuplicateQuestion(index)}
              onRemove={() => handleRemoveQuestion(index)}    
              onMoveUp={() => handleMoveQuestionUp(index)}
              onMoveDown={() => handleMoveQuestionDown(index)}/>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}