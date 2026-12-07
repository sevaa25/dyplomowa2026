"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { StanTestu } from "@prisma/client";
import { ArrowLeft, ArrowRight, Lock, Save, Send, Unlock } from "lucide-react";
import { TestDto, TestSchema } from "@/lib/validations/test";
import { TestCreationStep } from "@/data/tests-data";
import { checkTestChanges } from "@/lib/services/detect-test-changes";
import { updateTest } from "@/actions/test";
import { useTestDraftActions, useTestDraftStep, useTestExpandedIndex, useTestUnlocked} from "@/stores/useTestDraftStore";
import TestMetadata from "./test-creator/test-metadata";
import TestQuestionsList from "./test-creator/test-questions-list";
import TestReview from "./test-creator/test-review";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { useTestStepForward } from "@/lib/hooks/useTestStepForward";

export interface EditableTestContext {
  testId: string;
  version: number;
  status: StanTestu;
  submissionsCount: number;
  initialDto: TestDto;
}

interface TestEditorProps {
  testContext: EditableTestContext;
}

export default function TestEditor({ testContext }: TestEditorProps) {
  const { testId, version, submissionsCount, initialDto } = testContext;
  const router = useRouter();
  const step = useTestDraftStep();
  const isUnlocked = useTestUnlocked();
  const expandedIndex = useTestExpandedIndex(); 
  const { setStep, setIsUnlocked, initEditor, setExpandedIndex } = useTestDraftActions();
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const hasSubmissions = submissionsCount > 0;
  const form = useForm<TestDto>({ resolver: zodResolver(TestSchema), mode: "onSubmit", defaultValues: initialDto});
  const {handleStepForward} = useTestStepForward(form);

  useEffect(() => {
    initEditor(hasSubmissions);
  }, [testId, hasSubmissions, initEditor]);

  const currentValues = useWatch({control: form.control, defaultValue: initialDto})
  const { hasChanges, isChangeStructural } = checkTestChanges(initialDto, currentValues as TestDto);
  const willClone = hasSubmissions && isChangeStructural;

  const handleSave = (targetStatus: StanTestu) => {
    startTransition(async () => {
      const isValid = await form.trigger();
      if (!isValid) {
        setIsConfirmModalOpen(false);
        toast.add({ type: "error", description: "Formularz zawiera błędy walidacji." });
        return;
      }
      const result = await updateTest(testId, form.getValues(), targetStatus);
      if (!result.success) {
        toast.add({ type: "error", description: result.error });
        return;
      }

      setIsConfirmModalOpen(false);
      toast.add({ type: "success", description: result.isCloned ? `Utworzono nową wersję testu.`: "Zmiany w teście zostały zapisane."});

      router.push("/admin/tests");
      router.refresh();
    });
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={(e) => e.preventDefault()} className="mx-auto w-full max-w-5xl space-y-8">
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="min-h-[480px]">
            {step === 1 && <TestMetadata />}

            {step === 2 && (
              <div className="space-y-6">
                {hasSubmissions && (
                  <div className="flex flex-col gap-3 rounded-lg border-2 border-border/60 bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2.5 text-sm">
                      {isUnlocked ? ( <Unlock className="h-4 w-4 shrink-0 text-primary" />) 
                      : 
                        ( <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />) 
                      }
                      <span className="text-xs text-muted-foreground">
                        {isUnlocked
                          ? `Edycja pytań odblokowana. Zapisanie zmian utworzy nową wersję (v${version + 1}).`
                          : "Edycja pytań zablokowana. Odblokuj jeżeli chcesz wprowadzić zmiany."}
                      </span>
                    </div>

                    <Button type="button" variant="outline" size="sm" onClick={() => setIsUnlocked(!isUnlocked)} className="shrink-0 text-xs">
                      {isUnlocked ? "Zablokuj pytania" : "Odblokuj edycję pytań"}
                    </Button>
                  </div>
                )}

                <div className={cn(!isUnlocked && "pointer-events-none select-none opacity-60")}>
                  <TestQuestionsList expandedIndex={expandedIndex} setExpandedIndex={setExpandedIndex}/>
                </div>
              </div>
            )}

            {step === 3 && <TestReview />}
          </div>

          <div className="flex items-center justify-between border-t border-border pt-6 mt-8">
            {step > 1 ? (
              <Button type="button" variant="outline" onClick={() => setStep((step - 1) as TestCreationStep)}>
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Wstecz
              </Button>) 
            : (
              <Button type="button" variant="ghost" onClick={() => router.push("/admin/tests")}>
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Anuluj
              </Button>
            )}

            {step < 3 ? (
              <Button type="button" onClick={handleStepForward}>
                Dalej
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>) 
            : (
              <Button type="button" disabled={!hasChanges || isPending} onClick={() => setIsConfirmModalOpen(true)}>
                {willClone ? `Zapisz jako v${version + 1}` : "Zapisz zmiany"}
              </Button>
            )}
          </div>
        </div>

        <AlertDialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
          <AlertDialogContent className="!max-w-2xl w-[92vw] sm:w-[640px] rounded-2xl border-2 border-border/80 bg-card p-6 shadow-2xl sm:p-8">
            <AlertDialogHeader className="space-y-4">
              <div>
                <div>
                  <AlertDialogTitle className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    {willClone ? `Utworzenie wersji v${version + 1}` : "Zapis zmian w teście"}
                  </AlertDialogTitle>
                </div>
              </div>
            </AlertDialogHeader>

            <AlertDialogFooter className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-border/60 pt-6">
              <AlertDialogCancel disabled={isPending} variant="destructive"
                  className="h-10 bg-destructive/10 hover:bg-destructive/20 transition-colors border-destructive/50">
                    Wróć
              </AlertDialogCancel>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <Button type="button" variant="outline" disabled={isPending} onClick={() => handleSave(StanTestu.BRUDNOPIS)}
                  className="h-10 bg-amber-600 text-white shadow-sm hover:bg-amber-500 active:bg-amber-700 transition-all">
                  <Save className="mr-1.5 h-4 w-4" />
                  Zapisz jako Brudnopis
                </Button>

                <Button type="button" disabled={isPending} onClick={() => handleSave(StanTestu.OPUBLIKOWANY)}
                  className="h-10 bg-send text-white shadow-md hover:bg-send-hover active:bg-send-active transition-all">
                  <Send className="mr-1.5 h-4 w-4" />
                  Opublikuj
                </Button>
              </div>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </form>
    </FormProvider>
  );
}