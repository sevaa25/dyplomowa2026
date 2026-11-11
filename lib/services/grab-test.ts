import { StanTestu } from "@prisma/client";
import prisma from "@/lib/prisma";

export interface TakenTestContext {
  testId: string;
  name: string;
  description: string;
  authorName: string;
  categories: { name: string; description: string }[];
  profiles: { name: string; description: string }[];
  questions: {
    id: string;
    text: string;
    description: string;
    answers: { id: string; text: string }[];
  }[];
}


export async function getTestForTaking(testId: string): Promise<TakenTestContext | null> {
  const test = await prisma.test.findFirst({
    where: { TestId: testId, Stan: StanTestu.OPUBLIKOWANY },
    select: {
      TestId: true,
      Nazwa: true,
      Opis: true,
      Uzytkownik: { select: { Imie: true, Email: true } },
      KategorieTestu: { select: { Kategoria: true } },
      Profile: { select: { ProfilWartoscTekstowa: true, ProfilOpis: true } },
      Pytania: {
        orderBy: { Kolejnosc: "asc" },
        select: {
          PytanieId: true,
          PytanieWartoscTekstowa: true,
          PytanieOpis: true,
          Odpowiedzi: {
            select: { OdpowiedzId: true, OdpowiedzWartoscTekstowa: true },
          },
        },
      },
    },
  });

  if (!test) return null;

  return {
    testId: test.TestId,
    name: test.Nazwa,
    description: test.Opis ?? "",
    authorName: test.Uzytkownik.Imie ?? test.Uzytkownik.Email,
    categories: test.KategorieTestu.map(({ Kategoria: k }) => ({
      name: k.KategoriaWartoscTekstowa,
      description: k.KategoriaOpis ?? "",
    })),
    profiles: test.Profile.map((p) => ({
      name: p.ProfilWartoscTekstowa,
      description: p.ProfilOpis ?? "",
    })),
    questions: test.Pytania.map((q) => ({
      id: q.PytanieId,
      text: q.PytanieWartoscTekstowa,
      description: q.PytanieOpis ?? "",
      answers: q.Odpowiedzi.map((a) => ({
        id: a.OdpowiedzId,
        text: a.OdpowiedzWartoscTekstowa,
      })),
    })),
  };
}
