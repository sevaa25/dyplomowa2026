import prisma from "@/lib/prisma";
import { StanTestu } from "@prisma/client";
import { TestDto } from "../validations/test";

export interface CreateTestOptions {
  status?: StanTestu;
  version?: number;
  parentTestId?: string | null;
}

export default async function createTest(input: TestDto, adminId: string, options?: CreateTestOptions) {
  const definedProfiles = new Set(input.profiles.map((p) => p.name.trim().toLowerCase()));

  if (definedProfiles.size !== input.profiles.length) throw new Error("Lista profili zawiera duplikaty");

  for (const question of input.questions) {
    for (const answer of question.answers) {
      for (const link of answer.profiles) {
        const normalizedKey = link.profile.trim().toLowerCase();
        if (!definedProfiles.has(normalizedKey)) throw new Error(`Nie znaleziono profilu o podanym kluczu "${link.profile}"`);
      }
    }
  }

  return await prisma.$transaction(
    async (tx) => {
      const profilIdMap = new Map<string, string>();
      const newTest = await tx.test.create({
        data: {
          Nazwa: input.name.trim(),
          Opis: input.description,
          UzytkownikId: adminId,
          Stan: options?.status ?? StanTestu.BRUDNOPIS,
          Wersja: options?.version ?? 1,
          TestNadrzednyId: options?.parentTestId ?? null,
          KategorieTestu: {
            create: input.categories.map((category) => {
              const catName = category.name.trim();
              return {
                Kategoria: {
                  connectOrCreate: {
                    where: { KategoriaWartoscTekstowa: catName },
                    create: {
                      KategoriaWartoscTekstowa: catName,
                      KategoriaOpis: category.description,
                    },
                  },
                },
              };
            }),
          },
          Profile: {
            create: input.profiles.map((p) => ({
              ProfilWartoscTekstowa: p.name.trim(),
              ProfilOpis: p.description,
            })),
          },
        },
        include: { Profile: true},
      });

      for (const createdProfil of newTest.Profile) {
        profilIdMap.set(createdProfil.ProfilWartoscTekstowa.trim().toLowerCase(),createdProfil.ProfilId);
      }

      for (let i = 0; i < input.questions.length; ++i) {
        const questionDef = input.questions[i];

        await tx.pytanie.create({
          data: {
            PytanieWartoscTekstowa: questionDef.text.trim(),
            PytanieOpis: questionDef.description,
            Kolejnosc: i + 1,
            TestId: newTest.TestId,
            Odpowiedzi: {
              create: questionDef.answers.map((odp) => ({
                OdpowiedzWartoscTekstowa: odp.text.trim(),
                PowiazaniaOdpowiedziZProfilem: {
                  createMany: {
                    skipDuplicates: true,
                    data: odp.profiles.map((powiazanie) => {
                      const normalizedKey = powiazanie.profile.trim().toLowerCase();
                      return {
                        ProfilId: profilIdMap.get(normalizedKey)!,
                        WartoscStopniaPowiazania: powiazanie.weight,
                      };
                    }),
                  },
                },
              })),
            },
          },
        });
      }

      return newTest;
    },
    {
      timeout: 15000,
    }
  );
}