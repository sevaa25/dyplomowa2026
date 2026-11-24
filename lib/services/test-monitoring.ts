import prisma from "@/lib/prisma";
import { StanTestu } from "@prisma/client";

export interface DailyActivityPoint {
  dateKey: string;
  label: string;
  count: number;
}

export interface RatingBucket {
  star: number;
  count: number;
  percent: number;
}

export interface ProfileMonitoringStat {
  profileId: string;
  name: string;
  avgPercent: number;
  avgPoints: number;
  minPercent: number;
  maxPercent: number;
  lowPercent: number;
  midPercent: number;
  highPercent: number;
}

export interface QuestionMonitoringStat {
  id: string;
  order: number;
  text: string;
  totalResponses: number;
  answers: {
    id: string;
    text: string;
    count: number;
    percent: number;
  }[];
}

export interface TestMonitoringContext {
  testId: string;
  name: string;
  status: StanTestu;
  version: number;
  categories: string[];
  questionsCount: number;
  totalAttempts: number;
  avgDurationSec: number;
  minDurationSec: number;
  maxDurationSec: number;
  avgRating: number | null;
  ratingsCount: number;
  commentsCount: number;
  dailyActivity: DailyActivityPoint[];
  ratingDistribution: RatingBucket[];
  profileStats: ProfileMonitoringStat[];
  questionStats: QuestionMonitoringStat[];
}

function buildLast14DaysActivity(dates: Date[]): DailyActivityPoint[] {
  const counts = new Map<string, number>();

  for (const date of dates) {
    const key = date.toISOString().slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const days: DailyActivityPoint[] = [];
  const today = new Date();

  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}`;

    days.push({ dateKey: key, label, count: counts.get(key) ?? 0});
  }

  return days;
}

export async function getTestMonitoringStats(testId: string): Promise<TestMonitoringContext | null> {
  const test = await prisma.test.findUnique({
    where: { TestId: testId },
    include: {
      KategorieTestu: { select: { Kategoria: { select: { KategoriaWartoscTekstowa: true } } } },
      Profile: { orderBy: { ProfilWartoscTekstowa: "asc" } },
      Pytania: {
        orderBy: { Kolejnosc: "asc" },
        include: {
          Odpowiedzi: {
            include: {
              _count: { select: { OdpowiedziUzytkownika: true } },
            },
          },
        },
      },
    },
  });

  if (!test) return null;

  const [attempts, profileScores] = await Promise.all([
    prisma.uczestnictwo.findMany({
      where: { TestId: testId, CzyZakonczono: true },
      select: {
        startedAt: true,
        completedAt: true,
        Ocena: { select: { OcenaWartoscTekstowa: true } },
        _count: { select: { Komentarze: true } },
      },
    }),
    prisma.wynikProfilu.findMany({
      where: { Uczestnictwo: { TestId: testId, CzyZakonczono: true } },
      select: {
        ProfilId: true,
        Punkty: true,
        Procent: true,
      },
    }),
  ]);

  const totalAttempts = attempts.length;
  const durations = attempts.filter((a) => a.completedAt).map((a) => Math.max(1, Math.round((a.completedAt!.getTime() - a.startedAt.getTime()) / 1000)));
  const avgDurationSec = durations.length > 0 ? Math.round(durations.reduce((sum, sec) => sum + sec, 0) / durations.length) : 0;
  const minDurationSec = durations.length > 0 ? Math.min(...durations) : 0;
  const maxDurationSec = durations.length > 0 ? Math.max(...durations) : 0;
  const ratingCounts = new Map<number, number>([ [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]);

  let ratingSum = 0;
  let ratingsCount = 0;
  let commentsCount = 0;

  for (const a of attempts) {
    commentsCount += a._count.Komentarze;
    if (a.Ocena) {
      const value = Number(a.Ocena.OcenaWartoscTekstowa);
      if (value >= 1 && value <= 5) {
        ratingSum += value;
        ratingsCount++;
        ratingCounts.set(value, (ratingCounts.get(value) ?? 0) + 1);
      }
    }
  }

  const avgRating = ratingsCount > 0 ? Math.round((ratingSum / ratingsCount) * 10) / 10 : null;
  const ratingDistribution: RatingBucket[] = [5, 4, 3, 2, 1].map((star) => {
    const count = ratingCounts.get(star) ?? 0;
    return { star, count, percent: ratingsCount > 0 ? Math.round((count / ratingsCount) * 100) : 0};
  });
  const scoresByProfile = new Map<string, { points: number[]; percents: number[] }>();
  
  for (const s of profileScores) {
    const entry = scoresByProfile.get(s.ProfilId) ?? { points: [], percents: [] };
    entry.points.push(s.Punkty);
    entry.percents.push(Math.round(s.Procent ?? 0));
    scoresByProfile.set(s.ProfilId, entry);
  }

  const profileStats: ProfileMonitoringStat[] = test.Profile.map((prof) => {
    const entry = scoresByProfile.get(prof.ProfilId);
    if (!entry || entry.percents.length === 0) {
      return { profileId: prof.ProfilId, name: prof.ProfilWartoscTekstowa, avgPercent: 0, avgPoints: 0, minPercent: 0, maxPercent: 0, 
        lowPercent: 0, midPercent: 0, highPercent: 0};
    }
    const total = entry.percents.length;
    const avgPercent = Math.round(entry.percents.reduce((a, b) => a + b, 0) / total);
    const avgPoints = Math.round((entry.points.reduce((a, b) => a + b, 0) / total) * 10) / 10;
    const lowCount = entry.percents.filter((p) => p <= 33).length;
    const midCount = entry.percents.filter((p) => p > 33 && p <= 66).length;
    const highCount = total - lowCount - midCount;

    return { profileId: prof.ProfilId, name: prof.ProfilWartoscTekstowa, avgPercent, avgPoints, minPercent: Math.min(...entry.percents),
      maxPercent: Math.max(...entry.percents), lowPercent: Math.round((lowCount / total) * 100), midPercent: Math.round((midCount / total) * 100),
      highPercent: Math.round((highCount / total) * 100),
    };
  });

  const questionStats: QuestionMonitoringStat[] = test.Pytania.map((q) => {
    const totalResponses = q.Odpowiedzi.reduce((sum, a) => sum + a._count.OdpowiedziUzytkownika, 0);

    return { id: q.PytanieId, order: q.Kolejnosc, text: q.PytanieWartoscTekstowa, totalResponses,
      answers: q.Odpowiedzi.map((a) => {
        const count = a._count.OdpowiedziUzytkownika;
        return { id: a.OdpowiedzId, text: a.OdpowiedzWartoscTekstowa, count, percent: totalResponses > 0 ? Math.round((count / totalResponses) * 100) : 0};
      }),
    };
  });

  const completedDates = attempts.map((a) => a.completedAt ?? a.startedAt);

  return { 
    testId: test.TestId, name: test.Nazwa, status: test.Stan, version: test.Wersja,
    categories: test.KategorieTestu.map(({ Kategoria }) => Kategoria.KategoriaWartoscTekstowa),
    questionsCount: test.Pytania.length, totalAttempts, avgDurationSec,
    minDurationSec, maxDurationSec, avgRating, ratingsCount,
    commentsCount, dailyActivity: buildLast14DaysActivity(completedDates), 
    ratingDistribution, profileStats, questionStats,
  };
}