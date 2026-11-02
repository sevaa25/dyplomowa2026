"use client";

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
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [creationStep, setCreationStep] = useState<TestCreationStep>(1);
  const form = useForm<TestDto>({ resolver: zodResolver(TestSchema), mode: "onSubmit",
    defaultValues: {
      name: "",
      description: "",
      categories: [initialCategory],
      profiles: [{ name: "", description: "" }],
      questions: [],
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
            toast.add({ type: "error", description: "Popraw błędy zanim przejść dalej" });

        }
    }
    else if (creationStep === 2){
      const isStep2Valid = await form.trigger("questions");

      if (!isStep2Valid){
        const questionErrors = form.formState.errors.questions;

        if (Array.isArray(questionErrors)){
          const firstErrorIndex = questionErrors.findIndex((err) => Boolean(err));

          if (firstErrorIndex !== -1){
            setExpandedIndex(firstErrorIndex);
            toast.add({ type: "error", description: `Popraw błędy zanim przejść dalej`});
          }
        }
        return;
      }
      setCreationStep(3);
      window.scrollTo({top: 0, behavior: "smooth"});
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
            {creationStep === 2 && <TestQuestionsList expandedIndex={expandedIndex} setExpandedIndex={setExpandedIndex} />}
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