import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { TestCreationStep } from "@/data/tests-data"
import { TEST_CREATION_STEPS } from "@/data/tests-data";


interface TestProgressBarProps {
    step: TestCreationStep;
    handleStepChange: (newStep: TestCreationStep) => void
}

export default function TestProgressBar({step, handleStepChange}: TestProgressBarProps){
    return(
        <div className="flex flex-col gap-4 rounded-sm border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                {TEST_CREATION_STEPS.map((s) => {
                    const isActive = step === s.id;
                    const isCompleted = step > s.id;

                    return (
                        <Button key={s.id} type="button" variant="ghost" disabled={!isActive && !isCompleted}
                            onClick={() => handleStepChange(s.id as TestCreationStep)}
                            className={`h-auto p-2 transition-all duration-200 hover:bg-transparent ${
                                isActive ? "cursor-pointer hover:font-bold hover:scale-[1.05] hover:text-md" : ""}`}>
                            <div className="min-w-0">
                                <h2 className="truncate text-sm font-semibold transition-all">{s.id}. {s.title}</h2>
                            </div>
                        </Button>
                    )
                })}
            </div>
        </div>
    )
}