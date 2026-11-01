"use client"

import { ProfileDto, TestDto } from "@/lib/validations/test"
import { useFieldArray, useFormContext, useWatch } from "react-hook-form"
import {useSortable} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, Badge, ChevronDown, ChevronUp, Copy, GripVertical, Plus, Trash2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import TestCreatorAnswerRow from "./test-creator-answer-row";

interface TestSortableQuestion{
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

export default function TestSortableQuestion({id, index, totalQuestions, isExpanded, profiles,
    onToggleExpand, onDuplicate, onRemove, onMoveUp, onMoveDown}: TestSortableQuestion){
    const {register, formState: {errors}, getValues, setValue} = useFormContext<TestDto>();
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({id});
    const questionText = useWatch({name: `questions.${index}.text`});
    const {fields: answersList, append: addAnswer, remove: removeAnswer} = useFieldArray({name: `question.${index}.answers`});
    const style = { transform: CSS.Transform.toString(transform), transition};
    const handleReverseWeights = () => {
        const currentAnswers = getValues(`questions.${index}.answers`) || [];
    
        if (currentAnswers.length < 2) return;

        const reversed = [...currentAnswers].reverse().map((a) => a.profiles);
        reversed.forEach((profiles, answerIdx) => {
            setValue(`questions.${index}.answers.${answerIdx}.profiles`, profiles, {shouldDirty: true});
        });
        toast.add({type: "success", description: "Odwrócona punktację skali"})
    };

    const addEmptyAnswer = () => {
        addAnswer({text: "", profiles: [{profile: profiles?.[0]?.name ?? "",weight: 0}]});
    }

    return (
        <div ref={setNodeRef} style={style}
            className={cn(
                "rounded-xl border border-border bg-card transition-shadow",
                isDragging && "z-30 opacity-85 shadow-xl ring-2 ring-primary")}>
                    <div className="flex items-center justify-between gap-2 px-3 py-3 sm:px-4">
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            <Button type="button" 
                                className="cursor-grab touch-none rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
                                title="Przeciągnij, aby zmienić kolejność" {...attributes} {...listeners}>
                                <GripVertical className="h-4 w-4" />
                            </Button>

                            <Badge className="shrink-0">#{index + 1}</Badge>

                            <Button type="button" onClick={onToggleExpand} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                                <span className="truncate text-sm font-medium">
                                    {questionText || "Nowe pytanie (kliknij, aby uzupełnić treść)..."}
                                </span>
                            </Button>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                            <Badge className="hidden text-xs sm:inline-flex">{answersList?.length ?? 0} odp.</Badge>

                            <div className="hidden items-center sm:flex">
                                <Button type="button" variant="ghost" size="icon" className="h-8 w-8"
                                    disabled={index === 0} onClick={onMoveUp} title="Przesuń wyżej">
                                    <ChevronUp className="h-4 w-4" />
                                </Button>

                                <Button type="button" variant="ghost" size="icon" className="h-8 w-8"
                                    disabled={index === totalQuestions - 1} onClick={onMoveDown} title="Przesuń niżej">
                                    <ChevronDown className="h-4 w-4" />
                                </Button>
                            </div>

                            <Button type="button" variant="ghost" size="icon" className="h-8 w-8"
                                onClick={onDuplicate} title="Duplikuj pytanie">
                                <Copy className="h-4 w-4" />
                            </Button>

                            <Button type="button" variant="ghost" size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                onClick={onRemove} title="Usuń pytanie">
                                <Trash2 className="h-4 w-4" />
                            </Button>

                            <Button type="button" variant={isExpanded ? "secondary" : "ghost"} size="sm"
                                onClick={onToggleExpand} className="ml-1">
                                {isExpanded ? "Zwiń" : "Edytuj"}
                            </Button>
                        </div>
                    </div>

                    {isExpanded && (
                        <div className="space-y-6 border-t border-border bg-muted/10 p-4 sm:p-6">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5 sm:col-span-2">
                                    <Label>Pytanie #{index + 1}: </Label>
                                    <Input placeholder="Wpisz treść pytania..." {...register(`questions.${index}.text`)}/>
                                </div>

                                 <div className="space-y-1.5 sm:col-span-2">
                                    <Label>Opis (opcjonalnie)</Label>
                                    <Input placeholder="Zaznacz pierwszą odpowiedź, która przychodzi Ci na myśl."
                                        {...register(`questions.${index}.description`)}/>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                <Label className="text-sm font-semibold">Skalowanie oraz profilowanie odpowiedzi</Label>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Button type="button" variant="outline" size="sm" onClick={handleReverseWeights}
                                        title="Odwróć kolejność wag">
                                        <ArrowUpDown className="mr-1.5 h-3.5 w-3.5" />
                                        Odwróć wagi skali
                                    </Button>

                                    <Button type="button" variant="outline" size="sm" onClick={addEmptyAnswer}>
                                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                                        Dodaj odpowiedź
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                {answersList.map((ansField, answerIdx) => (
                                    <TestCreatorAnswerRow key={ansField.id} questionIndex={index} answerIndex={answerIdx}
                                        isRemoveable={answersList.length > 2} handleAnswerRemoval={() => removeAnswer(answerIdx)}
                                        availableProfiles={profiles}/>
                                ))}
                            </div>
                        </div>
                    </div>
                    )}
        </div>
    )
}