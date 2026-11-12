"use server";

import { auth } from "@/auth";
import { submitTestDB } from "@/lib/services/submit-test-take";
import { SubmitTestDto, SubmitTestSchema } from "@/lib/validations/submission";
import { revalidatePath } from "next/cache";

export type SubmitTestActionResult = { success: boolean; submissionId?: string; error?: string };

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
    return { success: true, submissionId };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Wystąpił błąd podczas zapisu wyniku.",
    };
  }
};