"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { StanTestu } from "@prisma/client";
import { ArrowLeft, ArrowRight, Lock, Save, Send, Unlock } from "lucide-react";
import { TestDto, TestSchema } from "@/lib/validations/test";
import { TestCreationStep } from "@/data/tests-data";
import { checkTestChanges } from "@/lib/services/detect-test-changes";
import { updateTest } from "@/actions/test";
import {
  useTestDraftActions,
  useTestDraftStep,
  useTestUnlocked,
} from "@/stores/useTestDraftStore";

import TestMetadata from "./test-creator/test-metadata";
import TestQuestionsList from "./test-creator/test-questions-list";
import TestReview from "./test-creator/test-review";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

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
  const { setStep, setIsUnlocked, initEditor } = useTestDraftActions();

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const hasSubmissions = submissionsCount > 0;

  const form = useForm<TestDto>({
    resolver: zodResolver(TestSchema),
    mode: "onTouched",
    defaultValues: initialDto,
  });

  useEffect(() => {
    initEditor(hasSubmissions);
  }, [testId, hasSubmissions, initEditor]);

  const currentValues = form.watch();
  const { hasChanges, isChangeStructural } = checkTestChanges(initialDto, currentValues);
  const willClone = hasSubmissions && isChangeStructural;

  const handleNextStep = async () => {
    if (step === 1) {
      const isStep1Valid = await form.trigger(["name", "description", "categories", "profiles"]);
      const profiles = form.getValues("profiles");
      const names = profiles.map((p) => p.name.trim().toLowerCase());

      if (new Set(names).size !== names.length) {
        toast.add({ type: "error", description: "Nazwy profili muszą być unikalne." });
        return;
      }

      if (isStep1Valid) {
        setStep(2);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        toast.add({ type: "error", description: "Popraw błędy w konfiguracji testu." });
      }
    } else if (step === 2) {
      const isStep2Valid = await form.trigger(["questions"]);
      if (isStep2Valid) {
        setStep(3);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        toast.add({ type: "error", description: "Popraw błędy w pytaniach przed przejściem dalej." });
      }
    }
  };

  const handleSave = (targetStatus: StanTestu) => {
    startTransition(async () => {
      const isValid = await form.trigger();
      if (!isValid) {
        setIsConfirmOpen(false);
        toast.add({ type: "error", description: "Formularz zawiera błędy walidacji." });
        return;
      }

      const result = await updateTest(testId, form.getValues(), targetStatus);

      if (!result.success) {
        toast.add({ type: "error", description: result.error });
        return;
      }

      setIsConfirmOpen(false);
      toast.add({
        type: "success",
        description: result.isCloned
          ? `Utworzono nową wersję testu (v${result.version}) i zarchiwizowano poprzednią.`
          : "Zmiany w teście zostały zapisane.",
      });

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
                      {isUnlocked ? (
                        <Unlock className="h-4 w-4 shrink-0 text-primary" />
                      ) : (
                        <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className="text-xs text-muted-foreground">
                        {isUnlocked
                          ? `Edycja pytań odblokowana. Zapisanie zmian strukturalnych utworzy nową wersję (v${version + 1}).`
                          : "Pytania są zablokowane, ponieważ test posiada już podejścia użytkowników."}
                      </span>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsUnlocked(!isUnlocked)}
                      className="shrink-0 text-xs"
                    >
                      {isUnlocked ? "Zablokuj pytania" : "Odblokuj edycję pytań"}
                    </Button>
                  </div>
                )}

                <div className={cn(!isUnlocked && "pointer-events-none select-none opacity-60")}>
                  <TestQuestionsList />
                </div>
              </div>
            )}

            {step === 3 && <TestReview />}
          </div>

          {/* Dolny pasek nawigacji wewnątrz karty */}
          <div className="flex items-center justify-between border-t border-border pt-6 mt-8">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep((step - 1) as TestCreationStep)}
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Wstecz
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.push("/admin/tests")}
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Anuluj
              </Button>
            )}

            {step < 3 ? (
              <Button type="button" onClick={handleNextStep}>
                Dalej
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="button"
                disabled={!hasChanges || isPending}
                onClick={() => setIsConfirmOpen(true)}
              >
                {willClone ? `Zapisz jako v${version + 1}` : "Zapisz zmiany"}
              </Button>
            )}
          </div>
        </div>

        {/* Modal potwierdzenia zapisu */}
        <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {willClone ? `Utworzenie wersji v${version + 1}` : "Zapisanie zmian w teście"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {willClone
                  ? `Wykryto zmiany w strukturze pytań lub profili. Obecny test (v${version}) zostanie przeniesiony do archiwum, a w jego miejsce powstanie nowa wersja (v${version + 1}).`
                  : `Czy chcesz zapisać wprowadzone zmiany w teście „${form.getValues("name")}” (v${version})?`}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
              <AlertDialogCancel disabled={isPending}>Wróć</AlertDialogCancel>

              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => handleSave(StanTestu.BRUDNOPIS)}
              >
                <Save className="mr-1.5 h-4 w-4" />
                Zapisz jako Brudnopis
              </Button>

              <Button
                type="button"
                disabled={isPending}
                onClick={() => handleSave(StanTestu.OPUBLIKOWANY)}
              >
                <Send className="mr-1.5 h-4 w-4" />
                Zapisz i Opublikuj
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </form>
    </FormProvider>
  );
}