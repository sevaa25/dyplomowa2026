import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import TestDefaults from "./test-defaults-toolbar";
import { TestQuestionsArray } from "./test-questions-array";
import { TestDto } from "@/lib/validations/test";
import { useState } from "react";
import { DefaultQuestionType } from "@/data/tests-data";
import { createQuestionFromTemplate } from "@/lib/test-utilities";

export default function TestQuestionsList(){
    const {register, formState: {errors}, getValues, setValue} = useFormContext<TestDto>();
    const testProfiles = useWatch({name: "profiles", defaultValue: []}) ?? [];
    const [defaultQuestionType, setDefaultQuestionType] = useState<DefaultQuestionType>("LIKERT_5");
    const [defaultTargetedProfile, setDefaultTargetedProfile] = useState<string>(testProfiles[0].name ?? "" );
    const {fields: questionsList, append: addQuestion, remove: removeQuestion, move, insert} = useFieldArray<TestDto, "questions">({name: "questions"});
    const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
    const handleAddQuestion = () => {
        const newQuestion = createQuestionFromTemplate(defaultQuestionType,defaultTargetedProfile);
        addQuestion(newQuestion);
    }

    return(
        <>
            <TestDefaults defaultQuestionType={defaultQuestionType} setDefaultQuestionType={setDefaultQuestionType}
                defaultTargetedProfile={defaultTargetedProfile} setDefaultTargetedProfile={setDefaultTargetedProfile} profiles={testProfiles}
                questionsCount={questionsList.length} onAddQuestion={handleAddQuestion} onCollapse={() => setExpandedIndex(null)}/>
            <TestQuestionsArray questionsList={questionsList} expandedIndex={expandedIndex} setExpandedIndex={setExpandedIndex}
                move={move} removeQuestion={removeQuestion} insertQuestion={insert} onAddQuestion={handleAddQuestion}/>
        </>
    )
}