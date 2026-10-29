import z from 'zod'

export const CategorySchema = z.object({
    id: z.string().uuid().optional(),
    name: z.string().min(2, "Minimalna długość nazwy kategorii: 2"),
    description: z.string().nullable().optional()
});

export const AnswerProfileConnectionSchema = z.object({
    profile: z.string().min(3, "Minimalna długość profilu: 3"),
    weight: z.number().int("Waga musi być liczbą całkowitą").min(-100, "Minimalna waga to -100").max(100, "Maksymalna waga to 100"),
    
})

export const AnswerSchema = z.object({
    text: z.string().min(1, "Odpowiedź nie może być pusta"),
    profiles: z.array(AnswerProfileConnectionSchema).min(1, "Odpowiedź musi być przypisana do przynajmniej jednego profilu"),
});

export const QuestionSchema = z.object({
    text: z.string().min(3, "Minimalna długość pytania: 3 litery"),
    description: z.string().optional().nullable(),
    answers: z.array(AnswerSchema).min(2, "Pytanie musi zawierać przynajmniej dwie odpowiedzi")
})

export const ProfileSchema = z.object({
    name: z.string().min(3, "Podaj nazwę profila, przynajmniej 3 litery"),
    description: z.string().nullable().optional()
})

export const TestSchema = z.object({
    name: z.string().min(3, "Podaj nazwę testu, przynajmniej 3 litery"),
    description: z.string().nullable().optional(),
    categories: z.array(CategorySchema).min(1, "Test musi zawierać przynajmniej jedną kategorię"),
    profiles: z.array(ProfileSchema).min(1, "Test musi zawierać przynajmniej jeden profil"),
    questions: z.array(QuestionSchema).min(1, "Test musi zawierać przynajmniej jedno pytanie")
})
.superRefine((data, ctx) => {
    const normalizedProfiles = data.profiles.map((p) =>
      p.name.trim().toLowerCase()
    );
    const uniqueProfiles = new Set(normalizedProfiles);

    if (uniqueProfiles.size !== normalizedProfiles.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Profile nie mogą się powtarzać.",
        path: ["profiles"],
      });
    }

    data.questions.forEach((q, qIndex) => {
      q.answers.forEach((a, aIndex) => {
        const seenInAnswer = new Set<string>();

        a.profiles.forEach((p, pIndex) => {
          const normalizedTarget = p.profile.trim().toLowerCase();

          if (!uniqueProfiles.has(normalizedTarget)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Wskazany profil "${p.profile}" nie istnieje na liście profili testu.`,
              path: ["questions", qIndex, "answers", aIndex, "profiles", pIndex, "profile"],
            });
          }

          if (seenInAnswer.has(normalizedTarget)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Profil "${p.profile}" został już przypisany do tej odpowiedzi.`,
              path: ["questions", qIndex, "answers", aIndex, "profiles", pIndex, "profile"],
            });
          }
          seenInAnswer.add(normalizedTarget);
        });
      });
    });
  });

export type CategoryDto = z.infer<typeof CategorySchema>
export type AnswerProfileDto = z.infer<typeof AnswerProfileConnectionSchema>;
export type AnswerDto = z.infer<typeof AnswerSchema>
export type QuestionDto = z.infer<typeof QuestionSchema>
export type ProfileDto = z.infer<typeof ProfileSchema>
export type TestDto = z.infer<typeof TestSchema>