import prisma from "@/lib/prisma";
import { Rola, StanTestu } from "@prisma/client";

export interface FavoriteCategoryStat {
  name: string;
  count: number;
  percent: number;
}

export interface ProfileAttemptItem {
  submissionId: string;
  testId: string;
  testName: string;
  version: number;
  status: StanTestu;
  completedAt: string;
  categories: string[];
  hasNewerVersion: boolean;
  latestVersion: number | null;
}

export interface UserProfileContext {
  userId: string;
  name: string;
  avatar: string | null;
  role: Rola;
  memberSince: string;
  isOwner: boolean;
  stats: {
    totalAttempts: number;
    uniqueTestsCount: number;
    commentsCount: number;
    ratingsCount: number;
    favoriteCategories: FavoriteCategoryStat[];
  };
  attempts: ProfileAttemptItem[] | null;
}

export async function getUserProfile(profileUserId: string, viewerId?: string): Promise<UserProfileContext | null> {

  const user = await prisma.uzytkownik.findUnique({
    where: { UzytkownikId: profileUserId },
    select: {
      UzytkownikId: true,
      Imie: true,
      Avatar: true,
      Rola: true,
      createdAt: true,
      _count: { select: { Komentarze: true }},
    },
  });

  if (!user) return null;

  const isOwner = viewerId === user.UzytkownikId;

  const completedAttempts = await prisma.uczestnictwo.findMany({
    where: {
      UzytkownikId: user.UzytkownikId,
      CzyZakonczono: true,
    },
    orderBy: { completedAt: "desc" },
    select: {
      UczestnictwoId: true,
      startedAt: true,
      completedAt: true,
      Ocena: { select: { OcenaId: true } },
      Test: {
        select: {
          TestId: true,
          Nazwa: true,
          Wersja: true,
          Stan: true,
          TestNadrzednyId: true,
          KategorieTestu: {
            select: { Kategoria: { select: { KategoriaWartoscTekstowa: true } } },
          },
        },
      },
    },
  });

  const uniqueTestRoots = new Set<string>();
  const categoryCounts = new Map<string, number>();
  let ratingsCount = 0;

  for (const attempt of completedAttempts) {
    const rootId = attempt.Test.TestNadrzednyId ?? attempt.Test.TestId;
    uniqueTestRoots.add(rootId);
    if (attempt.Ocena) ratingsCount++;

    for (const { Kategoria } of attempt.Test.KategorieTestu) {
      const catName = Kategoria.KategoriaWartoscTekstowa;
      categoryCounts.set(catName, (categoryCounts.get(catName) ?? 0) + 1);
    }
  }

  const totalCategoryHits = Array.from(categoryCounts.values()).reduce((sum, n) => sum + n, 0);
  const favoriteCategories: FavoriteCategoryStat[] = Array.from(categoryCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([name, count]) => ({ name, count, percent: totalCategoryHits > 0 ? Math.round((count / totalCategoryHits) * 100) : 0}));

  let attempts: ProfileAttemptItem[] | null = null;

  if (isOwner) {
    const rootIds = Array.from(uniqueTestRoots);
    const latestVersionByRoot = new Map<string, number>();

    if (rootIds.length > 0) {
      const publishedFamilyTests = await prisma.test.findMany({
        where: {
          Stan: StanTestu.OPUBLIKOWANY,
          OR: [{ TestId: { in: rootIds } }, { TestNadrzednyId: { in: rootIds } }],
        },
        select: {
          TestId: true,
          TestNadrzednyId: true,
          Wersja: true,
        },
      });

      for (const t of publishedFamilyTests) {
        const rootId = t.TestNadrzednyId ?? t.TestId;
        const prevMax = latestVersionByRoot.get(rootId) ?? 0;
        
        if (t.Wersja > prevMax) latestVersionByRoot.set(rootId, t.Wersja);
        
      }
    }

    attempts = completedAttempts.map((a) => {
      const rootId = a.Test.TestNadrzednyId ?? a.Test.TestId;
      const latestVersion = latestVersionByRoot.get(rootId) ?? null;

      return {
        submissionId: a.UczestnictwoId,
        testId: a.Test.TestId,
        testName: a.Test.Nazwa,
        version: a.Test.Wersja,
        status: a.Test.Stan,
        completedAt: (a.completedAt ?? a.startedAt).toISOString(),
        categories: a.Test.KategorieTestu.map(({ Kategoria }) => Kategoria.KategoriaWartoscTekstowa),
        hasNewerVersion: Boolean(latestVersion && latestVersion > a.Test.Wersja),
        latestVersion,
      };
    });
  }

  return {
    userId: user.UzytkownikId,
    name: user.Imie?.trim() || "Użytkownik",
    avatar: user.Avatar,
    role: user.Rola,
    memberSince: user.createdAt.toISOString(),
    isOwner,
    stats: {
      totalAttempts: completedAttempts.length,
      uniqueTestsCount: uniqueTestRoots.size,
      commentsCount: user._count.Komentarze,
      ratingsCount,
      favoriteCategories,
    },
    attempts,
  };
}