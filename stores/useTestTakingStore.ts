import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface TestTakingState {
    testId: string | null;
    page: number;
    answers: Record<string,string>;
    startedAt: string | null;
    _hasHydrated: boolean;
    actions: {
        initSession: (testId: string) => void;
        setPage: (page: number) => void;
        setAnswer: (questionId: string, answerId: string) => void;
        clearSession: () => void;
        setHasHydrated: (state: boolean) => void;
    }
}

export const useTestTakingStore = create<TestTakingState>()(
    persist((set, get) => ({
        testId: null, page: 0, answers: {}, startedAt: null, _hasHydrated: false,
        actions: {
            initSession: (testId) => {
                if(get().testId !== testId){
                    set({testId: null, page: 0, answers: {}, startedAt: null});
                };
            },
            setPage: (page: number) => set((state) => ({page, startedAt: page === 1 && !state.startedAt 
                ? new Date().toISOString() : state.startedAt
            })),
            setAnswer: (questionId: string, answerId: string) => set((state) => ({answers: {...state.answers, [questionId]: answerId}})),
            clearSession: () => set({testId: null, page: 0, answers: {}, startedAt: null}),
            setHasHydrated: (state) => set({_hasHydrated: state})
        },
    }),
    {
        name: "user-test-taking-session",
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({
            testId: state.testId,
            page: state.page,
            answers: state.answers,
            startedAt: state.startedAt
        }),
        onRehydrateStorage: () => (state) => {
            state?.actions.setHasHydrated(true);
        },
    }
));

export const useTestTakingPage = () => useTestTakingStore((state) => state.page); 
export const useTestTakingAnswers = () => useTestTakingStore((state) => state.answers);
export const useTestTakingStartedAt = () => useTestTakingStore((state) => state.startedAt);
export const useTestTakingHydration = () => useTestTakingStore((state) => state._hasHydrated);
export const useTestTakingActions = () => useTestTakingStore((state) => state.actions);