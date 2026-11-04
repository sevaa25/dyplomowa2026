"use client";

import { useFieldArray, useWatch } from "react-hook-form";
import TestDefaults from "./test-defaults-toolbar";
import { TestQuestionsArray } from "./test-questions-array";
import { TestDto } from "@/lib/validations/test";
import { useState } from "react";
import { DefaultQuestionType } from "@/data/tests-data";
import { createQuestionFromTemplate } from "@/lib/services/test-questions-utilities";

interface TestQuestionsListProps  {
    expandedIndex: number | null;
    setExpandedIndex: (index: number | null | ((prev: number | null) => number | null)) => void;
}

export default function TestQuestionsList({expandedIndex, setExpandedIndex}:TestQuestionsListProps) {
  const testProfiles = useWatch({ name: "profiles" }) ?? [];
  const [defaultQuestionType, setDefaultQuestionType] = useState<DefaultQuestionType>("LIKERT_5");
  const [defaultTargetedProfile, setDefaultTargetedProfile] = useState<string>(testProfiles[0].name ?? "");
  const { fields: questionsList, append: addQuestion, remove, move, insert} = useFieldArray<TestDto, "questions">({ name: "questions" });
  const handleAddQuestion = () => {
    const newQuestion = createQuestionFromTemplate(defaultQuestionType,defaultTargetedProfile);

    addQuestion(newQuestion);
    setExpandedIndex(questionsList.length);
  };

  return (
    <div className="space-y-10">
      <TestDefaults defaultQuestionType={defaultQuestionType} setDefaultQuestionType={setDefaultQuestionType}
        defaultTargetedProfile={defaultTargetedProfile} setDefaultTargetedProfile={setDefaultTargetedProfile}
        profiles={testProfiles} questionsCount={questionsList.length} onAddQuestion={handleAddQuestion}/>
      <TestQuestionsArray questionsList={questionsList} expandedIndex={expandedIndex} setExpandedIndex={setExpandedIndex}
        move={move} removeQuestion={remove} insertQuestion={insert} onAddQuestion={handleAddQuestion}/>
    </div>
  );
}