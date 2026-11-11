import prisma from "@/lib/prisma";
import { SubmitTestDto } from "@/lib/validations/submission";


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