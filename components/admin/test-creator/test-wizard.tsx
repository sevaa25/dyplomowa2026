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
import TestReview from "./test-review";
import { toast } from "@/components/ui/toast";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Save, Send } from "lucide-react";
import { StanTestu } from "@prisma/client";

interface TestWizardProps {
  initialCategory: CategoryDto;
}

export default function TestWizard({ initialCategory }: TestWizardProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [creationStep, setCreationStep] = useState<TestCreationStep>(1);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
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

  const handleFinalSubmit = (wybranyStanTestu: StanTestu) => {
    console.log("wsdsd");
  }

  const handleDialogOpen = () => setIsConfirmModalOpen(true);

  return (
    <FormProvider {...form}>
      <div className="mx-auto w-full max-w-5xl py-8">
        <form className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <TestProgressBar step={creationStep} handleStepChange={setCreationStep} />

          <div className="p-6 sm:p-8">
            {creationStep === 1 && <TestMetadata />}
            {creationStep === 2 && <TestQuestionsList expandedIndex={expandedIndex} setExpandedIndex={setExpandedIndex} />}
            {creationStep === 3 && <TestReview />}
          </div>

          <AlertDialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Potwierdzenie utworzenia testu</AlertDialogTitle>
                        <AlertDialogDescription>Czy chcesz utworzyć ten test{" "}
                            <strong className="text-foreground">{form.getValues("name")}</strong>{" "}
                                ({form.getValues("questions")?.length ?? 0} pytań)? Wybierz, czy
                                test ma zostać zapisany jako roboczy brudnopis, czy od razu opublikowany dla użytkowników.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
                        <AlertDialogCancel disabled={form.formState.isSubmitting}>Anuluj</AlertDialogCancel>

                        <Button type="button" variant="secondary" disabled={form.formState.isSubmitting} onClick={() => handleFinalSubmit(StanTestu.BRUDNOPIS)}>
                            {form.formState.isSubmitting ? (
                                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                            ) : (
                                <Save className="mr-1.5 h-4 w-4" />)}
                            Zapisz jako Brudnopis
                        </Button>

                        <Button type="button" disabled={form.formState.isSubmitting} onClick={() => handleFinalSubmit(StanTestu.OPUBLIKOWANY)}>
                            {form.formState.isSubmitting ? (
                                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="mr-1.5 h-4 w-4" />
                            )}
                            Zapisz i Opublikuj
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

          <TestFooter step={creationStep} moveBack={handleStepBack} moveForward={handleStepForward} openConfirmModal={handleDialogOpen}/>
        </form>
      </div>
    </FormProvider>
  );
}