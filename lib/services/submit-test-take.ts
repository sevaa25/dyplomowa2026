import prisma from "@/lib/prisma";
import { SubmitTestDto } from "@/lib/validations/submission";
import { StanTestu } from "@prisma/client";

export async function hasUserTakenTest(userId: string, testId: string): Promise<boolean> {
  const existing = await prisma.uczestnictwo.findFirst({
    where: {
      UzytkownikId: userId,
      TestId: testId,
      CzyZakonczono: true,
    },
    select: { UczestnictwoId: true },
  });

  return Boolean(existing);
}

export async function getLatestPublishedTestId(testId: string): Promise<string | null> {
  const test = await prisma.test.findUnique({
    where: { TestId: testId },
    select: { TestId: true, TestNadrzednyId: true },
  });

  if (!test) return null;

  const rootId = test.TestNadrzednyId ?? test.TestId;
  const latest = await prisma.test.findFirst({
    where: {
      Stan: StanTestu.OPUBLIKOWANY,
      OR: [{ TestId: rootId }, { TestNadrzednyId: rootId }],
    },
    orderBy: { Wersja: "desc" },
    select: { TestId: true },
  });

  return latest?.TestId ?? null;
}

export async function submitTestDB(userId: string, input: SubmitTestDto) {

  const test = await prisma.test.findUnique({
    where: { TestId: input.testId },
    include: {
      Profile: { select: { ProfilId: true } },
      Pytania: {
        include: {
          Odpowiedzi: {
            include: { PowiazaniaOdpowiedziZProfilem: true },
          },
        },
      },
    },
  });

  if (!test) throw new Error("Nie znaleziono testu.");

  const scores = new Map<string, { points: number; min: number; max: number }>();
  test.Profile.forEach((p) => scores.set(p.ProfilId, { points: 0, min: 0, max: 0 }));

  const userAnswersData = test.Pytania.map((q) => {
    const pickedAnswerId = input.answers[q.PytanieId];
    const pickedAnswer = q.Odpowiedzi.find((a) => a.OdpowiedzId === pickedAnswerId);

    if (!pickedAnswer) throw new Error(`Brak odpowiedzi dla pytania #${q.Kolejnosc}`);
    

    test.Profile.forEach((p) => {
      const weights = q.Odpowiedzi.map((a) => a.PowiazaniaOdpowiedziZProfilem.find((link) => link.ProfilId === p.ProfilId)?.WartoscStopniaPowiazania ?? 0);

      if (weights.some((w) => w !== 0)) {
        const profileStat = scores.get(p.ProfilId)!;
        profileStat.min += Math.min(...weights);
        profileStat.max += Math.max(...weights);

        const earnedPoints = pickedAnswer.PowiazaniaOdpowiedziZProfilem.find((link) => link.ProfilId === p.ProfilId)?.WartoscStopniaPowiazania ?? 0;

        profileStat.points += earnedPoints;
      }
    });

    return {
      PytanieId: q.PytanieId,
      OdpowiedzId: pickedAnswer.OdpowiedzId,
    };
  });

  const profileResultsData = Array.from(scores.entries()).map(([profilId, { points, min, max }]) => {
    const span = max - min;
    const percentage = span > 0 ? Math.round(((points - min) / span) * 100) : 0;

    return {
      ProfilId: profilId,
      Punkty: points,
      Procent: Math.max(0, Math.min(100, percentage)),
    };
  });

  const existingAttempt = await prisma.uczestnictwo.findFirst({
    where: { UzytkownikId: userId, TestId: test.TestId },
    orderBy: { startedAt: "desc" },
    select: { UczestnictwoId: true },
  });

  if (existingAttempt) {
    await prisma.$transaction(async (tx) => {
      await tx.odpowiedzUzytkownika.deleteMany({
        where: { UczestnictwoId: existingAttempt.UczestnictwoId },
      });
      await tx.wynikProfilu.deleteMany({
        where: { UczestnictwoId: existingAttempt.UczestnictwoId },
      });
      await tx.uczestnictwo.update({
        where: { UczestnictwoId: existingAttempt.UczestnictwoId },
        data: {
          startedAt: new Date(input.startedAt),
          completedAt: new Date(),
          CzyZakonczono: true,
          OdpowiedziUzytkownika: { createMany: { data: userAnswersData } },
          Wyniki: { createMany: { data: profileResultsData } },
        },
      });
    });

    return existingAttempt.UczestnictwoId;
  }

  const participation = await prisma.uczestnictwo.create({
    data: {
      UzytkownikId: userId,
      TestId: test.TestId,
      startedAt: new Date(input.startedAt),
      completedAt: new Date(),
      CzyZakonczono: true,
      OdpowiedziUzytkownika: { createMany: { data: userAnswersData } },
      Wyniki: { createMany: { data: profileResultsData } },
    },
  });

  return participation.UczestnictwoId;
}