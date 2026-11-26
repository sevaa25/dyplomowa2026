"use server"

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { UpdateProfileDto, UpdateProfileSchema } from "@/lib/validations/profile";
import { revalidatePath } from "next/cache";

export type UpdateProfileResult = {success: boolean; error?: string}

export const updateProfile = async(rawInput: UpdateProfileDto): Promise<UpdateProfileResult> => {
    try{
        const session = await auth();
        const userId = session?.user.id;
        if(!userId) return {success: false, error: "Zaloguj się, aby edytować profil"}

        const parsed = UpdateProfileSchema.safeParse(rawInput);
        if (!parsed.success) return {success: false, error: parsed.error.issues[0].message}

        await prisma.uzytkownik.update({
            where: {UzytkownikId: userId},
            data: {
                Imie: parsed.data.name,
                Avatar: parsed.data.avatar
            }
        });

        revalidatePath("/profile/%{userId}");
        revalidatePath("/", "layout");

        return {success: true};
     } 
     catch {
        return {success: false, error: "Nie udało się zaaktualizować profil"}
    }
}
