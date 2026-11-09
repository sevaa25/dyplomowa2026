import { UseFormReturn } from "react-hook-form";
import { TestDto } from "@/lib/validations/test";
import { useTestDraftActions, useTestDraftStep } from "@/stores/useTestDraftStore";
import { toast } from "@/components/ui/toast";

export function useTestStepForward(form: UseFormReturn<TestDto>) {
  const { trigger, formState } = form;
  const step = useTestDraftStep();
  const { setStep, setExpandedIndex } = useTestDraftActions();

  const handleStepForward = async () => {
    if (step === 1) {
      const isStep1Valid = await trigger(["name","description","categories","profiles"]);
      
      if (isStep1Valid) {
        setStep(2);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } 
      else {
        toast.add({ type: "error", description: "Popraw błędy w konfiguracji testu."});
      }
    }

    if (step === 2) {
      const isStep2Valid = await trigger(["questions"]);

      if (isStep2Valid) {
        setStep(3);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      const questionErrors = formState.errors.questions;
      if (Array.isArray(questionErrors)) {
        const firstErrorIndex = questionErrors.findIndex((err) => Boolean(err));
        if (firstErrorIndex !== -1) {
          setExpandedIndex(firstErrorIndex);
          toast.add({type: "error", description: "Popraw błędy w pytaniach przed przejściem dalej."});
        }
      }
    }
  };

  return { handleStepForward };
}