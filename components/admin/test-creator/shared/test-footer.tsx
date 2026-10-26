"use client"

import { Button } from "@/components/ui/button";
import { TestCreationStep } from "@/data/tests-data";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";


interface TestFooterProps{
    step: TestCreationStep;
    handleStepChange: (newStep: TestCreationStep) => void;
}

export default function TestFooter({step, handleStepChange}: TestFooterProps){
    const router = useRouter();

    return(
        <div className="sticky bottom-0 flex items-center justify-between rounded-sm border border-border bg-card/95 p-2 shadow-lg backdrop-blur">
            <div>
                {step == 1 ? (
                    <Button type="button" variant="destructive"
                        onClick={() => router.push("/admin/tests/create")}>
                        <ArrowLeft className="mr-1.5 h-4 w-4"/>
                        Powrót to wyboru kategorii
                    </Button>
                ): (
                    <Button type="button" variant="destructive"
                        onClick={() => handleStepChange((step - 1) as TestCreationStep )}>
                        <ArrowLeft className="mr-1.5 h-4 w-4"/>
                        Wstecz
                    </Button>
                )}
            </div>
            <div className="">
                {step == 3 ? (
                    <Button type="button" variant="secondary"
                        onClick={() => router.push("/admin/tests")}>
                        Opublikuj test
                    </Button>
                ): (
                    <Button type="button" variant = "success"
                        onClick={() => handleStepChange((step + 1) as TestCreationStep )}>
                        <ArrowRight className="mr=1.5 h-4 w-4"/>
                        Dalej
                    </Button>
                )}
            </div>
        </div>
    )
}