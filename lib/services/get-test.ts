import { EditableTestContext } from "@/components/admin/test-editor";
import prisma from "@/lib/prisma";
import { TestDto } from "@/lib/validations/test";

export type RawTestWithRelations = NonNullable<Awaited<ReturnType<typeof getTestById>>>;

export async function getTestById(testId: string) {
  return await prisma.test.findUnique({
    where: { TestId: testId },
    include: {
      _count: { select: { Uczestnictwa: true } },
      KategorieTestu: { select: { Kategoria: true } },
      Profile: true,
      Pytania: {
        orderBy: { Kolejnosc: "asc" },
        include: {
          Odpowiedzi: {
            include: {
              PowiazaniaOdpowiedziZProfilem: {
                select: {
                  WartoscStopniaPowiazania: true,
                  Profil: { select: { ProfilWartoscTekstowa: true } },
                },
              },
            },
          },
        },
      },
    },
  });
}

export function mapTestToDto(test: RawTestWithRelations): TestDto {
  return {
    name: test.Nazwa,
    description: test.Opis ?? "",
    categories: test.KategorieTestu.map(({ Kategoria: k }) => ({
      name: k.KategoriaWartoscTekstowa,
      description: k.KategoriaOpis ?? "",
    })),
    profiles: test.Profile.map((p) => ({
      name: p.ProfilWartoscTekstowa,
      description: p.ProfilOpis ?? "",
    })),
    questions: test.Pytania.map((q) => ({
      text: q.PytanieWartoscTekstowa,
      description: q.PytanieOpis ?? "",
      answers: q.Odpowiedzi.map((a) => ({
        text: a.OdpowiedzWartoscTekstowa,
        profiles: a.PowiazaniaOdpowiedziZProfilem.map((link) => ({
          profile: link.Profil.ProfilWartoscTekstowa,
          weight: link.WartoscStopniaPowiazania,
        })),
      })),
    })),
  };
}

export async function getTestForEdit(testId: string): Promise<EditableTestContext | null> {
  const test = await getTestById(testId);

  if (!test) return null;

  return {
    testId: test.TestId,
    version: test.Wersja,
    status: test.Stan,
    submissionsCount: test._count.Uczestnictwa,
    initialDto: mapTestToDto(test),
  };
}