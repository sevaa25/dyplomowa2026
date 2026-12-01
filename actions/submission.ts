"use server";

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { hasUserTakenTest, submitTestDB } from "@/lib/services/submit-test-take";
import { RateSubmissionDto, RateSubmissionSchema, SubmitTestDto, SubmitTestSchema } from "@/lib/validations/submission";
import { revalidatePath } from "next/cache";

export type SubmitTestActionResult = { success: boolean; submissionId?: string; error?: string };
export type RateSubmissionResult = {success: boolean, rating?: number, error?: string};

export const submitTest = async (rawInput: SubmitTestDto): Promise<SubmitTestActionResult> => {
  try {
    const session = await auth();
    const userId = session?.user.id;

    if (!userId) return { success: false, error: "Zaloguj się, aby zapisać wynik testu." };

    const validatedFields = SubmitTestSchema.safeParse(rawInput);
    if (!validatedFields.success) {
      return { success: false, error: validatedFields.error.issues[0].message };
    }

    const submissionId = await submitTestDB(userId, validatedFields.data);

    revalidatePath("/admin/tests");
    revalidatePath("/admin/monitoring");
    revalidatePath(`/tests/${rawInput.testId}`);
    revalidatePath(`/tests/${rawInput.testId}/results/${submissionId}`);
    revalidatePath(`/profile/${userId}`);
    return { success: true, submissionId };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Wystąpił błąd podczas zapisu wyniku.",
    };
  }
};
export const rateSubmission = async (rawInput: RateSubmissionDto): Promise<RateSubmissionResult> => {
  try {
    const session = await auth();
    const userId = session?.user.id;
    if (!userId) return { success: false, error: "Zaloguj się, aby ocenić test." };
    
    const validated = RateSubmissionSchema.safeParse(rawInput);
    
    if (!validated.success) return { success: false, error: validated.error.issues[0].message };

    const { submissionId, rating } = validated.data;
    const participation = await prisma.uczestnictwo.findUnique({
      where: { UczestnictwoId: submissionId },
      select: { UzytkownikId: true, TestId: true },
    });

    if (!participation || participation.UzytkownikId !== userId) return { success: false, error: "Nie możesz ocenić tego podejścia." };

    await prisma.ocena.upsert({
      where: { UczestnictwoId: submissionId },
      update: { OcenaWartoscTekstowa: String(rating) },
      create: {
        UczestnictwoId: submissionId,
        OcenaWartoscTekstowa: String(rating),
      },
    });

    revalidatePath(`/tests/${participation.TestId}/results/${submissionId}`);
    return { success: true, rating };
  } 
  catch {
    return { success: false, error: "Nie udało się zapisać oceny." };
  }
};
export const checkIfTestTaken = async (testId: string): Promise<boolean> => {
  const session = await auth();
  const userId = session?.user.id;
  if (!userId) return false;

  return await hasUserTakenTest(userId, testId);
};