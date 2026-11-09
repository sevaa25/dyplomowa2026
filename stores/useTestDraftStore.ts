import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { TestDto } from "@/lib/validations/test";
import { TestCreationStep } from "@/data/tests-data";

interface TestDraftState {
  step: TestCreationStep;
  draft: TestDto | null;
  isUnlocked: boolean;
  expandedIndex: number | null;
  _hasHydrated: boolean;
  actions: {
    setStep: (step: TestCreationStep) => void;
    setIsUnlocked: (isUncloked: boolean) => void;
    setExpandedIndex: (index: number | ((prev: number | null) => number | null) | null) => void;
    setDraft: (data: TestDto) => void;
    initEditor: (hasSubmisions: boolean) => void;
    updateDraft: (data: Partial<TestDto>) => void;
    clearDraft: () => void;
    setHasHydrated: (state: boolean) => void;
  };
}

export const useTestDraftStore = create<TestDraftState>()(
  persist((set) => ({
      step: 1,
      draft: null,
      isUnlocked: true,
      expandedIndex: 0,
      _hasHydrated: false,
      actions: {
        setStep: (step) => set({ step }),
        setIsUnlocked: (isUnlocked) => set({isUnlocked}),
        setExpandedIndex: (index) => set((state) => ({ expandedIndex: typeof index === "function" ? index(state.expandedIndex) : index})),
        setDraft: (draft) => set({ draft }),
        initEditor: (hasSubmission) => set({step: 1, isUnlocked: !hasSubmission}),
        updateDraft: (partialData) => set((state) => ({ draft: state.draft ? { ...state.draft, ...partialData } : null})),
        clearDraft: () => set({ draft: null, step: 1 }),
        setHasHydrated: (state) => set({ _hasHydrated: state }),
      },
    }),
    {
      name: "admin-test-creator-draft",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ step: state.step, draft: state.draft}),
      version: 1,
      migrate: (persistedState) => {
        return persistedState;
      },
      onRehydrateStorage: () => (state) => {
        state?.actions.setHasHydrated(true);
      },
    }
  )
);

export const useTestDraftStep =  () => useTestDraftStore((state)=> state.step);
export const useTestDraft = () => useTestDraftStore((state) => state.draft);
export const useTestUnlocked = () => useTestDraftStore((state) => state.isUnlocked);
export const useTestHydration = () => useTestDraftStore((state) => state._hasHydrated);
export const useTestExpandedIndex = () => useTestDraftStore((state) => state.expandedIndex);
export const useTestDraftActions = () => useTestDraftStore((state) => state.actions);