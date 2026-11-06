"use client";

import { CategoryDto, TestDto, TestSchema } from "@/lib/validations/test";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import TestProgressBar from "./shared/test-progressbar";
import TestFooter from "./shared/test-footer";
import { TestCreationStep } from "@/data/tests-data";
import TestMetadata from "./test-metadata";
import TestQuestionsList from "./test-questions-list";
import TestReview from "./test-review";
import { toast } from "@/components/ui/toast";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Save, Send } from "lucide-react";
import { StanTestu } from "@prisma/client";
import { useRouter } from "next/navigation";
import { constructTest } from "@/actions/test";
import { useTestDraft, useTestDraftActions, useTestDraftStep, useTestHydration} from "@/stores/useTestDraftStore";

interface TestWizardProps {
  initialCategory: CategoryDto;
}

export default function TestWizard({ initialCategory }: TestWizardProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const router = useRouter();
  const creationStep = useTestDraftStep();
  const draft = useTestDraft();
  const hasHydrated = useTestHydration();
  const { setStep, setDraft, clearDraft } = useTestDraftActions();
  const form = useForm<TestDto>({ resolver: zodResolver(TestSchema),
    mode: "onSubmit",
    defaultValues: {
      name: "",
      description: "",
      categories: [initialCategory],
      profiles: [{ name: "", description: "" }],
      questions: [],
    },
  });

  useEffect(() => {
    if (!hasHydrated) return;

    if (draft) {
      form.reset(draft);
      if (creationStep > 1 && (!draft.questions || draft.questions.length === 0)) {
        setStep(1);
      }
    } else if (creationStep > 1) {
      setStep(1);
    }
    setIsReady(true);
  }, [hasHydrated]);

  useEffect(() => {
    if (!isReady) return;

    const subscription = form.watch((values) => { setDraft(values as TestDto) });

    return () => subscription.unsubscribe();
  }, [form, isReady, setDraft]);

  const handleStepBack = () => {
    if (creationStep > 1) setStep((creationStep - 1) as TestCreationStep);
  };

  const handleStepForward = async () => {
    if (creationStep === 1) {
      const isStep1Valid = await form.trigger(["name", "description", "categories", "profiles"]);

      if (isStep1Valid) {
        setStep(2);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        toast.add({ type: "error", description: "Popraw błędy zanim przejść dalej" });
      }
    } else if (creationStep === 2) {
      const isStep2Valid = await form.trigger("questions");

      if (!isStep2Valid) {
        const questionErrors = form.formState.errors.questions;

        if (Array.isArray(questionErrors)) {
          const firstErrorIndex = questionErrors.findIndex((err) => Boolean(err));

          if (firstErrorIndex !== -1) {
            setExpandedIndex(firstErrorIndex);
            toast.add({ type: "error", description: `Popraw błędy zanim przejść dalej` });
          }
        }
        return;
      }
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      if (creationStep < 3) {
        setStep((creationStep + 1) as TestCreationStep);
      }
    }
  };

  const handleFinalSubmit = async (wybranyStanTestu: StanTestu) => {
    const isFormValid = await form.trigger();

    if (!isFormValid) {
      setIsConfirmModalOpen(false);
      toast.add({ type: "error", description: "Formularz zawiera błędy" });
      return;
    }

    const values = form.getValues();
    const result = await constructTest(values, wybranyStanTestu);

    if (!result.success) {
      toast.add({ type: "error", description: result.error });
      return;
    }

    clearDraft();
    setIsConfirmModalOpen(false);
    toast.add({ type: "success", description: "Pomyślnie utworzono test" });
    router.push("/admin/tests");
  };

  const handleDialogOpen = () => setIsConfirmModalOpen(true);

  if (!isReady) {
    return (
      <div className="mx-auto flex w-full max-w-5xl items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <FormProvider {...form}>
      <div className="mx-auto w-full max-w-5xl py-8">
        <form className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <TestProgressBar step={creationStep} handleStepChange={setStep} />

          <div className="p-6 sm:p-8">
            {creationStep === 1 && <TestMetadata />}
            {creationStep === 2 && (
              <TestQuestionsList expandedIndex={expandedIndex} setExpandedIndex={setExpandedIndex} />
            )}
            {creationStep === 3 && <TestReview />}
          </div>

          <AlertDialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
            <AlertDialogContent className="!max-w-2xl w-[92vw] sm:w-[640px] rounded-2xl border-2 border-border/80 bg-card p-6 shadow-2xl sm:p-8">
              <AlertDialogHeader className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary shadow-inner">
                    <Send className="h-6 w-6 stroke-[2.2]" />
                  </div>
                  <div>
                    <AlertDialogTitle className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                      Potwierdzenie publikacji
                    </AlertDialogTitle>
                    <p className="text-xs text-muted-foreground">Wybierz tryb zapisu testu</p>
                  </div>
                </div>
              </AlertDialogHeader>

              <AlertDialogFooter className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-border/60 pt-6">
                <AlertDialogCancel disabled={form.formState.isSubmitting} variant="destructive"
                  className="h-10 bg-destructive/10 hover:bg-destructive/20 transition-colors border-destructive/50">
                  Anuluj
                </AlertDialogCancel>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  <Button type="button" disabled={form.formState.isSubmitting} onClick={() => handleFinalSubmit(StanTestu.BRUDNOPIS)}
                    className="h-10 bg-amber-600 text-white shadow-sm hover:bg-amber-500 active:bg-amber-700 transition-all">
                    {form.formState.isSubmitting ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-1.5 h-4 w-4" />
                    )}
                    Zapisz jako Brudnopis
                  </Button>

                  <Button type="button" disabled={form.formState.isSubmitting} onClick={() => handleFinalSubmit(StanTestu.OPUBLIKOWANY)}
                    className="h-10 bg-send text-white shadow-md hover:bg-send-hover active:bg-send-active transition-all">
                    {form.formState.isSubmitting ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="mr-1.5 h-4 w-4" />
                    )}
                    Opublikuj
                  </Button>
                </div>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <TestFooter step={creationStep} moveBack={handleStepBack} moveForward={handleStepForward} openConfirmModal={handleDialogOpen}/>
        </form>
      </div>
    </FormProvider>
  );
}