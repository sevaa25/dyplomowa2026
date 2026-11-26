import z from "zod";

export const UpdateProfileSchema = z.object({
    name: z.string().min(2, "Nazwa użytkownika co najmniej dwa znaki").max(40, "Maksymalna długość nazwy użytkownika - 40"),
    avatar: z.string().nullable().optional()
        .refine((val) => !val || val.startsWith("data:image/") || val.startsWith("https://") || val.startsWith("http://"))
        .refine((val) => !val || val.length <= 750_000, "Plik avatara jest zbyt duży (maks. 500 KB)."),
});

export type UpdateProfileDto= z.infer<typeof UpdateProfileSchema>