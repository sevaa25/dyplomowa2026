"use client"

import { generateMultipleChoiceQuestion } from "@/lib/test-utilities";
import { CategoryDto, TestDto, TestSchema } from "@/lib/validations/test"
import {zodResolver} from "@hookform/resolvers/zod"
import { useState } from "react";
import {FormProvider, useForm} from "react-hook-form"
import TestProgressBar from "./shared/test-progressbar";
import TestFooter from "./shared/test-footer";
import { TestCreationStep } from "@/data/tests-data";
import TestMetadata from "./test-metadata";
import TestQuestionList from "./test-questionlist";
import TestPreview from "./test-preview";

interface TestWizardProps {
  initialCategory: CategoryDto;
}

export default function TestWizard({initialCategory}: TestWizardProps){
    const [creationStep, setCreationStep] = useState<TestCreationStep>(1);
    const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);


    const form = useForm<TestDto>(
        {
            resolver: zodResolver(TestSchema),
            mode: "onSubmit", // maybe change to onTouch later on
            defaultValues: {
                name: "-",
                description: "-",
                categories: [initialCategory],
                profiles: [{name: "-", description: "-"}],
                questions: [generateMultipleChoiceQuestion({question: "Q", profileName: "p"},["1","2","3","4"], {correctAnswerIndex: 1})],
            },
        });

    const handleStepBack = () => {
        setCreationStep((prev) => (prev > 1 ? (prev - 1) as TestCreationStep : prev));
    };

    const handleStepForward = () => {
        setCreationStep((prev) => (prev < 3 ? (prev + 1) as TestCreationStep : prev));
    }

    return(
        <FormProvider {...form}>
            <form className="mx-auto w-full max-w-5xl space-y-8">
                <TestProgressBar step={creationStep} handleStepChange={setCreationStep}/>
                <div className="min-h-auto">
                    {creationStep === 1 && <TestMetadata/>}
                    {creationStep === 2 && <TestQuestionList/>}
                    {creationStep === 3 && <TestPreview/>} 
                </div>

                <TestFooter step={creationStep} moveBack={handleStepBack} moveForward={handleStepForward} />
            </form>
        </FormProvider>
    )
}