import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProfileDto, TestDto } from "@/lib/validations/test";
import { Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";

interface TestCreationAnswerRowProps{
    questionIndex: number;
    answerIndex: number;
    isRemoveable: boolean;
    handleAnswerRemoval: () => void;
    availableProfiles: ProfileDto[];
}

export default function TestCreatorAnswerRow({questionIndex, answerIndex, isRemoveable, handleAnswerRemoval, availableProfiles}: TestCreationAnswerRowProps){
    const {register, formState: {errors}} = useFormContext<TestDto>();
    const {fields: answerProfiles, append: addAnswerProfile, remove: removeAnswerProfile} = useFieldArray({name: `questions.${questionIndex}.answers.${answerIndex}.profiles`});
    const errorText = errors.questions?.[questionIndex]?.answers?.[answerIndex]?.text;
    const answerNumber = String.fromCharCode(65 + answerIndex);
    const handleAddAnswerProfile = () => { addAnswerProfile({profile: availableProfiles[answerProfiles.length]?.name ?? "", weight: 0}) }
    
    return(
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-background p-2.5 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                    {answerNumber}
                </span>
                <div className="flex-1">
                    <Input placeholder={`Odpowiedź ${answerNumber}...`} className="h-8 text-sm"
                        {...register(`questions.${questionIndex}.answers.${answerIndex}.text`)}/>
                        {errorText && <p className="mt-1 text-xs text-destructive">{errorText.message}</p>}
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                {answerProfiles.map((answerprof, apIndex) => (
                    <div key={answerprof.id} className="flex items-center gap-1 rounded border border-border bg-muted/40 px-1.5 py-0.5 text-xs">
                        <select className="h-7 rounded border border-input bg-background px-1.5 text-xs"
                            {...register(`questions.${questionIndex}.answers.${answerIndex}.profiles.${apIndex}.profile`)}>
                            {availableProfiles.map((prof, pIndex) => (
                                <option key={pIndex} value={prof.name}>
                                    {prof.name || `Profil ${pIndex + 1}`}
                                </option>))}
                        </select>

                        <span className="text-[11px] text-muted-foreground">W:</span>
                        <Input type="number" className="h-7 w-14 px-1 text-center text-xs"
                            {...register(`questions.${questionIndex}.answers.${answerIndex}.profiles.${apIndex}.weight`, { valueAsNumber: true })}/>

                        {answerProfiles.length > 1 && (
                            <button type="button" onClick={() => removeAnswerProfile(apIndex)}
                                className="text-muted-foreground hover:text-destructive">
                                <Trash2 className="h-3 w-3" />
                            </button>
                        )}
                    </div>
                ))}

                {availableProfiles.length > answerProfiles.length && (
                    <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-xs" onClick={handleAddAnswerProfile}>
                        + Profil
                    </Button>
                )}

                <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    disabled={!isRemoveable} onClick={handleAnswerRemoval}>
                    <Trash2 className="h-3.5 w-3.5" />
                </Button>
            </div>
        </div>
    )
}