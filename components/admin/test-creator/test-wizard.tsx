"use client";

import { generateMultipleChoiceQuestion } from "@/lib/test-questions-utilities";
import { CategoryDto, TestDto, TestSchema } from "@/lib/validations/test";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import TestProgressBar from "./shared/test-progressbar";
import TestFooter from "./shared/test-footer";
import { TestCreationStep } from "@/data/tests-data";
import TestMetadata from "./test-metadata";
import TestQuestionsList from "./test-questions-list";
import TestPreview from "./test-preview";
import { toast } from "@/components/ui/toast";

interface TestWizardProps {
  initialCategory: CategoryDto;
}

export default function TestWizard({ initialCategory }: TestWizardProps) {
  const [creationStep, setCreationStep] = useState<TestCreationStep>(1);
  const form = useForm<TestDto>({ resolver: zodResolver(TestSchema), mode: "onSubmit",
    defaultValues: {
      name: "",
      description: "",
      categories: [initialCategory],
      profiles: [{ name: "", description: "" }],
      questions: [
        generateMultipleChoiceQuestion(
          { question: "", profileName: "" },
          ["", "", "", ""],
          { correctAnswerIndex: 0 }
        ),
      ],
    },
  });

  const handleStepBack = () => {
    setCreationStep((prev) => (prev > 1 ? ((prev - 1) as TestCreationStep) : prev));
  };

  const handleStepForward = async () => {
    if(creationStep === 1){
        const isStep1Valid = await form.trigger(["name","description","categories","profiles"]);

        if(isStep1Valid) {
            setCreationStep(2);
            window.scrollTo({top: 0, behavior: "smooth"});
        }
        else {
            toast.add({ type: "error", description: "Popraw błędy w kroku 1 przez przejściem dalej" });

        }
    }
    else{
        setCreationStep((prev) => (prev < 3 ? ((prev + 1) as TestCreationStep) : prev));
    }
    
  };

  return (
    <FormProvider {...form}>
      <div className="mx-auto w-full max-w-5xl py-8">
        <form className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <TestProgressBar step={creationStep} handleStepChange={setCreationStep} />

          <div className="p-6 sm:p-8">
            {creationStep === 1 && <TestMetadata />}
            {creationStep === 2 && <TestQuestionsList />}
            {creationStep === 3 && <TestPreview />}
          </div>

          <TestFooter
            step={creationStep}
            moveBack={handleStepBack}
            moveForward={handleStepForward}
          />
        </form>
      </div>
    </FormProvider>
  );
}