import { z } from "zod";

export const SubmitTestSchema = z.object({
  testId: z.string().uuid("Nieprawidłowy identyfikator testu"),
  startedAt: z.string().datetime(),
  answers: z.record(z.string().uuid(), z.string().uuid()),
});

export const RateSubmissionSchema = z.object({
  submissionId: z.string().uuid("Nieprawidłowy identyfikator podejścia"),
  rating: z.number().int().min(1, "Minimalna ocena to 1").max(5, "Maksymalna ocena to 5"),
});


export type SubmitTestDto = z.infer<typeof SubmitTestSchema>;
export type RateSubmissionDto = z.infer<typeof RateSubmissionSchema>;