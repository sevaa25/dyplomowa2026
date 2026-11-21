import { z } from "zod";

const textRule = z.string().trim().min(1, "Komentarz nie może być pusty.").max(2000, "Maksymalna długość to 2000 znaków.");

export const CreateCommentSchema = z.object({
    testId: z.string().uuid(),
    text: textRule,
    parentId: z.string().uuid().optional().nullable(),
});

export const EditCommentSchema = z.object({
    commentId: z.string().uuid(),
    text: textRule,
});

export type CreateCommentDto = z.infer<typeof CreateCommentSchema>;
export type EditCommentDto = z.infer<typeof EditCommentSchema>;