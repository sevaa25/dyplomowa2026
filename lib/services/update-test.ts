import prisma from "@/lib/prisma";
import { StanTestu } from "@prisma/client";
import { TestDto } from "../validations/test";
import { checkTestChanges } from "./detect-test-changes";
import { getTestById, mapTestToDto } from "./get-test";
import createTest from "./test-creator";

export async function updateTestDB( testId: string, input: TestDto, adminId: string, targetStatus?: StanTestu) {
  const existing = await getTestById(testId);
  if (!existing) throw new Error("Nie znaleziono testu.");

  const hasSubmissions = existing._count.Uczestnictwa > 0;
  const { isChangeStructural } = checkTestChanges(mapTestToDto(existing), input);
  const status = targetStatus ?? existing.Stan;
  const rootParentId = existing.TestNadrzednyId ?? existing.TestId;

  if (hasSubmissions && !isChangeStructural) {
    await prisma.kategoriaTestu.deleteMany({ where: { TestId: testId } });
    await prisma.test.update({
      where: { TestId: testId },
      data: {
        Nazwa: input.name.trim(),
        Opis: input.description,
        Stan: status,
        KategorieTestu: {
          create: input.categories.map((c) => ({
            Kategoria: {
              connectOrCreate: {
                where: { KategoriaWartoscTekstowa: c.name.trim() },
                create: {
                  KategoriaWartoscTekstowa: c.name.trim(),
                  KategoriaOpis: c.description,
                },
              },
            },
          })),
        },
      },
    });

    for (const p of input.profiles) {
      await prisma.profil.updateMany({
        where: { TestId: testId, ProfilWartoscTekstowa: p.name.trim() },
        data: { ProfilOpis: p.description },
      });
    }

    return { testId, isCloned: false, version: existing.Wersja };
  }

  if (hasSubmissions && isChangeStructural) {
    await prisma.test.update({
      where: { TestId: testId },
      data: { Stan: StanTestu.ARCHIWUM },
    });

    const newTest = await createTest(input, adminId, { status, version: existing.Wersja + 1, parentTestId: rootParentId});
    return { testId: newTest.TestId, isCloned: true, version: newTest.Wersja };
  }

  await prisma.test.delete({ where: { TestId: testId } });
  const newTest = await createTest(input, adminId, { status, version: existing.Wersja, parentTestId: existing.TestNadrzednyId});

  return { testId: newTest.TestId, isCloned: false, version: newTest.Wersja };
}