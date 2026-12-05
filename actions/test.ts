"use server"

export type CreateTestActionResult = { success: boolean; error?: string}
export type UpdateTestActionResult = { success: true; testId: string; isCloned: boolean; version: number} | { success: false; error: string};

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import createTest from "@/lib/services/test-creator";
import { updateTestDB } from "@/lib/services/update-test";
import { TestDto, TestSchema } from "@/lib/validations/test";
import { StanTestu } from "@prisma/client";
import { revalidatePath } from "next/cache";



export const constructTest = async (values: TestDto, wybranyStanTestu: StanTestu = StanTestu.BRUDNOPIS): Promise<CreateTestActionResult> =>{
    try{
        const session = await auth();
        const creatorId = session?.user.id;
        const isAdmin = session?.user.rola === "ADMIN";

        if(!creatorId) return {success: false, error: "Zaloguj się"}
        if(!isAdmin) return {success: false, error: "Brak uprawnien do tworzenia testu"}

        const validatedFields = TestSchema.safeParse(values);

        if(!validatedFields.success) {
            const firstError = validatedFields.error.issues[0].message;
            return {success: false, error: firstError};
        }

        const createdTest = await createTest(validatedFields.data, creatorId);

        if(wybranyStanTestu === StanTestu.OPUBLIKOWANY){
            await prisma.test.update({
                where: {TestId: createdTest.TestId},
                data: {Stan: wybranyStanTestu},
            });
        }
        revalidatePath("/admin/tests");
        return {success: true}
    }
    catch {
        console.error("Nie dało się utworzyć testu");
        return {success: false, error: "Wystąpił nieoczekiwany błąd podczas tworzenia testu"}
    }
}

export const updateTest = async (testId: string, rawInput: TestDto, targetStatus: StanTestu): Promise<UpdateTestActionResult> => {
    try {
        const session = await auth();
        const creatorId = session?.user.id;
        const isAdmin = session?.user.rola === "ADMIN";

        if(!creatorId) return {success: false, error: "Zaloguj się"}
        if(!isAdmin) return {success: false, error: "Brak uprawnien do edycji testu"}


        const validatedFields = TestSchema.safeParse(rawInput);
        if (!validatedFields.success) return { success: false, error: validatedFields.error.issues[0].message };
        
        const result = await updateTestDB(testId, validatedFields.data, creatorId, targetStatus);

        revalidatePath("/admin/tests");
        return { success: true, ...result };
    } 
    catch (error) {
        return { success: false, error: error instanceof Error ? error.message : "Błąd zapisu."};
    }
}

export const removeTest = async (testId: string) => {
    try {
        const session = await auth();
        const creatorId = session?.user.id;
        const isAdmin = session?.user.rola === "ADMIN";

        if (!creatorId) return { success: false, error: "Zaloguj się" };
        if (!isAdmin) return { success: false, error: "Brak uprawnień do usunięcia testu" };

        const testForDelete = await prisma.test.findUnique({
            where: { TestId: testId },
            select: { TestId: true, UzytkownikId: true }
        });

        if (!testForDelete) return { success: false, error: "Nie znaleziono testu do usunięcia" };
        if (creatorId !== testForDelete.UzytkownikId) return { success: false, error: "To nie twój test do usunięcia" };

        await prisma.test.delete({
            where: { TestId: testForDelete.TestId }
        });

        revalidatePath("/admin/tests");
        revalidatePath("/tests");

        return { success: true };
    } catch (error) {
        return { success: false, error: error instanceof Error ? error.message : "Błąd usunięcia testu." };
    }
};