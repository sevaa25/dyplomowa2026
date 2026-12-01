import prisma from "@/lib/prisma";
import { getLatestPublishedTestId } from "./submit-test-take";

export interface ProfileResultComparison {
  profileId: string;
  name: string;
  description: string;
  profilePoints: number;
  profilePercent: number;
  avgProfilePoints: number;
  avgProfilePercent: number;
}

export interface SubmissionResultContext {
  submissionId: string;
  testId: string;
  testName: string;
  testDescription: string;
  categories: string[];
  startedAt: string;
  completedAt: string;
  totalAttempts: number;
  userRating: number | null;
  profileResults: ProfileResultComparison[];
  latestTestId: string | null;
}

export async function getTestProfileAverages(testId: string) {
  const grouped = await prisma.wynikProfilu.groupBy({
    by: ["ProfilId"],
    where: {
      Uczestnictwo: {
        TestId: testId,
        CzyZakonczono: true,
      },
    },
    _avg: {
      Punkty: true,
      Procent: true,
    },
    _count: {
      _all: true,
    },
  });

  return new Map(
    grouped.map((row) => [
      row.ProfilId,
      {
        avgPoints: Math.round((row._avg.Punkty ?? 0) * 10) / 10,
        avgPercent: Math.round(row._avg.Procent ?? 0),
        sampleSize: row._count._all,
      },
    ])
  );
}

export async function getSubmissionResult(testId: string, submissionId: string, userId: string, isAdmin: boolean) : Promise<SubmissionResultContext | null>{
    const participation = await prisma.uczestnictwo.findFirst({
        where: {
            UczestnictwoId: submissionId,
            TestId: testId,
            CzyZakonczono: true,
        },
        include: {
            Ocena: true,
            Test: {
                select: {
                    Nazwa: true,
                    Opis: true,
                    KategorieTestu: {
                        select: { Kategoria: { select: { KategoriaWartoscTekstowa: true } } },
                    },
                    _count: {
                        select: { Uczestnictwa: { where: { CzyZakonczono: true } } },
                     },
                },
            },
            Wyniki: {
                include: {
                    Profil: {
                        select: {
                            ProfilId: true,
                            ProfilWartoscTekstowa: true,
                            ProfilOpis: true,
                        },
                    },
                },
                orderBy: { Profil: { ProfilWartoscTekstowa: "asc" } },
            },
        },
    });

    if(!participation) return null;
    if(participation.UzytkownikId !== userId && !isAdmin) return null;

    const [profileAveragesMap, latestTestId] = await Promise.all([getTestProfileAverages(testId), getLatestPublishedTestId(testId)]);
    const parsedTestRating = participation.Ocena ? Number(participation.Ocena.OcenaWartoscTekstowa) : null;

    return {
        submissionId: participation.UczestnictwoId,
        startedAt: participation.startedAt.toISOString(),
        completedAt: (participation.completedAt ?? participation.startedAt).toISOString(),
        testId: participation.TestId,
        testName: participation.Test.Nazwa,
        testDescription: participation.Test.Opis ?? "",
        categories: participation.Test.KategorieTestu.map(({ Kategoria }) => Kategoria.KategoriaWartoscTekstowa),
        totalAttempts: participation.Test._count.Uczestnictwa,
        userRating: (parsedTestRating && !Number.isNaN(parsedTestRating)) ? parsedTestRating : null,
        profileResults: participation.Wyniki.map((w) => {
            const avg = profileAveragesMap.get(w.ProfilId);
            const profilePercent = Math.round(w.Procent ?? 0);

            return {
                profileId: w.ProfilId,
                name: w.Profil.ProfilWartoscTekstowa,
                description: w.Profil.ProfilOpis ?? "",
                profilePoints: w.Punkty,
                profilePercent,
                avgProfilePoints: avg?.avgPoints ?? w.Punkty,
                avgProfilePercent: avg?.avgPercent ?? profilePercent,
            };
        }),
        latestTestId
    }
}