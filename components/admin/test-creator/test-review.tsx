"use client"

import TestProfilesSummary from "./test-profiles-summary";
import { FileText } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { TestDto } from "@/lib/validations/test";
import TestPreviewQuestions from "./test-preview-questions";

export default function TestReview(){

    const {getValues} = useFormContext<TestDto>();
    const testName = getValues("name");
    const testDescription = getValues("description");
    const testQuestions = getValues("questions");
    const testProfiles = getValues("profiles");
    const testCategories = getValues("categories");

    return (
    <div className="space-y-10">
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-xl font-bold uppercase tracking-wider text-foreground">
            PODSUMOWANIE I PODGLĄD TESTU
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Zweryfikuj informacje o teście, poprwaność pytań oraz rozkład profili.
          </p>
        </div>

        <div className="rounded-lg border-2 border-border/60 bg-muted/20 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-bold text-foreground">{testName.trim()}</h3>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {testCategories.map((cat) => (
                <span key={cat.name}
                  className="inline-flex items-center rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {cat.name}
                </span>
              ))}
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {testDescription?.trim() || "Brak opisu tego testu."}
          </p>
        </div>
      </div>

      <TestProfilesSummary profiles={testProfiles} questions={testQuestions} />
      <TestPreviewQuestions questions={testQuestions} />

    </div>
  );
}