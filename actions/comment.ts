"use server";

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { CommentActionResult } from "@/lib/types/forum";
import { CreateCommentDto, CreateCommentSchema, EditCommentDto, EditCommentSchema} from "@/lib/validations/comment";
import { revalidatePath } from "next/cache";

async function getAuthUser() {
  const session = await auth();
  if (!session?.user.id) return null;
  return { id: session.user.id, isAdmin: session.user.rola === "ADMIN" };
}

export const createComment = async (rawInput: CreateCommentDto): Promise<CommentActionResult> => {
    try {
        const user = await getAuthUser();
        if (!user) return { success: false, error: "Zaloguj się, aby dodać komentarz." };

        const parsed = CreateCommentSchema.safeParse(rawInput);
        if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

        const { testId, text, parentId } = parsed.data;
        const userAttempt = await prisma.uczestnictwo.findFirst({
            where: { TestId: testId, UzytkownikId: user.id },
            orderBy: { startedAt: "desc" },
            select: { UczestnictwoId: true },
        });

        let targetAttemptId = userAttempt?.UczestnictwoId ?? null;

        if (parentId) {
            const parent = await prisma.komentarz.findUnique({
                where: { KomentarzId: parentId },
                include: { Uczestnictwo: { select: { TestId: true, UczestnictwoId: true } } },
            });

            if (!parent || parent.Uczestnictwo.TestId !== testId) return { success: false, error: "Nie znaleziono komentarza nadrzędnego." };
            if (!targetAttemptId && user.isAdmin) targetAttemptId = parent.Uczestnictwo.UczestnictwoId;
        }
        if (!targetAttemptId) return { success: false, error: "Ukończ ten test, aby móc dodawać komentarze." };
        
        await prisma.komentarz.create({
            data: {
                KomentarzWartoscTekstowa: text,
                UzytkownikId: user.id,
                UczestnictwoId: targetAttemptId,
                KomentarzNadrzednyId: parentId ?? null,
            },
        });

        revalidatePath(`/tests/${testId}/forum`);
        return { success: true };
    } 
    catch {
        return { success: false, error: "Nie udało się dodać komentarza." };
    }
};

export const editComment = async (rawInput: EditCommentDto): Promise<CommentActionResult> => {
    try {
        const user = await getAuthUser();
        if (!user) return { success: false, error: "Zaloguj się, aby edytować komentarz." };

        const parsed = EditCommentSchema.safeParse(rawInput);
        if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

        const { commentId, text } = parsed.data;
        const existing = await prisma.komentarz.findUnique({
            where: { KomentarzId: commentId },
            include: { Uczestnictwo: { select: { TestId: true } } },
        });

        if (!existing) return { success: false, error: "Nie znaleziono komentarza." };
        if (existing.UzytkownikId !== user.id) return { success: false, error: "Możesz edytować tylko własne komentarze." };

        await prisma.komentarz.update({
            where: { KomentarzId: commentId },
            data: { KomentarzWartoscTekstowa: text },
        });

        revalidatePath(`/tests/${existing.Uczestnictwo.TestId}/forum`);
        return { success: true };
        } 
        catch {
            return { success: false, error: "Nie udało się zaktualizować komentarza." };
        }
};

export const deleteComment = async (commentId: string): Promise<CommentActionResult> => {
    try {
        const user = await getAuthUser();
        if (!user) return { success: false, error: "Zaloguj się, aby usunąć komentarz." };

        const existing = await prisma.komentarz.findUnique({
            where: { KomentarzId: commentId },
            include: { Uczestnictwo: { select: { TestId: true } } },
        });

        if (!existing) return { success: false, error: "Nie znaleziono komentarza." };
        if (existing.UzytkownikId !== user.id && !user.isAdmin) return { success: false, error: "Brak uprawnień do usunięcia komentarza." };
        
        await prisma.komentarz.delete({ where: { KomentarzId: commentId } });

        revalidatePath(`/tests/${existing.Uczestnictwo.TestId}/forum`);
        return { success: true };
    } 
    catch {
        return { success: false, error: "Nie udało się usunąć komentarza." };
    }
};