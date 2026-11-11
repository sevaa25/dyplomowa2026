import { z } from "zod";

export const SubmitTestSchema = z.object({
  testId: z.string().uuid("Nieprawidłowy identyfikator testu"),
  startedAt: z.string().datetime(),
  answers: z.record(z.string().uuid(), z.string().uuid()),
});

export type SubmitTestDto = z.infer<typeof SubmitTestSchema>;