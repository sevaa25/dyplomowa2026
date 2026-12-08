import { test, expect } from '@playwright/test';
import { StanTestu } from '@prisma/client';
import prisma from '@/lib/prisma';
import createTest from '@/lib/services/test-creator';
import { getLatestPublishedTestId, hasUserTakenTest, submitTestDB } from '@/lib/services/submit-test-take';
import { TestDto } from '@/lib/validations/test';

test.describe('Testing POMP calculation and safe retake', () => {
    test.describe.configure({ mode: 'serial' });

    const suffix = Date.now();
    const createdTestIds: string[] = [];
    const createdUserIds: string[] = [];

    let adminId: string;
    let userId: string;
    let testId: string;
    let firstAttemptId: string;
    let questions: { PytanieId: string; Kolejnosc: number; Odpowiedzi: { OdpowiedzId: string; OdpowiedzWartoscTekstowa: string }[] }[];
    const profileIds: Record<string, string> = {};

    test.beforeAll(async () => {
        const admin = await prisma.uzytkownik.create({
            data: { Email: `it_admin_pomp_${suffix}@test.com`, Imie: "AdminPomp", Rola: "ADMIN" },
        });
        const user = await prisma.uzytkownik.create({
            data: { Email: `it_user_pomp_${suffix}@test.com`, Imie: "UserPomp", Rola: "USER" },
        });

        adminId = admin.UzytkownikId;
        userId = user.UzytkownikId;
        createdUserIds.push(adminId, userId);

        const dto: TestDto = {
            name: `Test POMP ${suffix}`,
            description: "Test integracyjny normalizacji POMP",
            categories: [{ name: "Testy Osobowościowe", description: null }],
            profiles: [
                { name: "Profil Mieszany", description: null },
                { name: "Profil Staly", description: null },
            ],
            questions: [
                {
                    text: "Pytanie z wagą ujemną i dodatnią",
                    description: null,
                    answers: [
                        { text: "Min", profiles: [{ profile: "Profil Mieszany", weight: -2 }] },
                        { text: "Max", profiles: [{ profile: "Profil Mieszany", weight: 4 }] },
                    ],
                },
                {
                    text: "Pytanie neutralne dla Profilu Mieszanego i stałe dla Profilu Stalego",
                    description: null,
                    answers: [
                        { text: "Opcja A", profiles: [{ profile: "Profil Staly", weight: 2 }] },
                        { text: "Opcja B", profiles: [{ profile: "Profil Staly", weight: 2 }] },
                    ],
                },
                {
                    text: "Pytanie z wagami dodatnimi",
                    description: null,
                    answers: [
                        { text: "Niska", profiles: [{ profile: "Profil Mieszany", weight: 1 }] },
                        { text: "Wysoka", profiles: [{ profile: "Profil Mieszany", weight: 3 }] },
                    ],
                },
            ],
        };

        const created = await createTest(dto, adminId, { status: StanTestu.OPUBLIKOWANY });
        testId = created.TestId;
        createdTestIds.push(testId);

        for (const p of created.Profile) {
            profileIds[p.ProfilWartoscTekstowa] = p.ProfilId;
        }

        const loaded = await prisma.test.findUniqueOrThrow({
            where: { TestId: testId },
            include: {
                Pytania: {
                    orderBy: { Kolejnosc: "asc" },
                    include: { Odpowiedzi: true },
                },
            },
        });
        questions = loaded.Pytania;
    });

    test.afterAll(async () => {
        await prisma.test.deleteMany({ where: { TestId: { in: createdTestIds } } });
        await prisma.uzytkownik.deleteMany({ where: { UzytkownikId: { in: createdUserIds } } });
    });

    const pickAnswer = (qIndex: number, text: string) =>
        questions[qIndex].Odpowiedzi.find((a) => a.OdpowiedzWartoscTekstowa === text)!.OdpowiedzId;

    test('Reports false in hasUserTakenTest before completion', async () => {
        expect(await hasUserTakenTest(userId, testId)).toBe(false);
    });

    test('Rejects submission when any question answer is missing', async () => {
        await expect(
            submitTestDB(userId, {
                testId,
                startedAt: new Date().toISOString(),
                answers: {
                    [questions[0].PytanieId]: pickAnswer(0, "Max"),
                },
            })
        ).rejects.toThrow("Brak odpowiedzi dla pytania #2");
    });

    test('Calculates exact POMP for mixed weights and returns 0% when Smax === Smin', async () => {
        firstAttemptId = await submitTestDB(userId, {
            testId,
            startedAt: new Date(Date.now() - 10_000).toISOString(),
            answers: {
                [questions[0].PytanieId]: pickAnswer(0, "Max"),
                [questions[1].PytanieId]: pickAnswer(1, "Opcja A"),
                [questions[2].PytanieId]: pickAnswer(2, "Niska"),
            },
        });

        expect(await hasUserTakenTest(userId, testId)).toBe(true);

        const results = await prisma.wynikProfilu.findMany({
            where: { UczestnictwoId: firstAttemptId },
        });

        const mixed = results.find((r) => r.ProfilId === profileIds["Profil Mieszany"])!;
        const constant = results.find((r) => r.ProfilId === profileIds["Profil Staly"])!;

        expect(mixed.Punkty).toBe(5);
        expect(mixed.Procent).toBe(75);
        expect(constant.Punkty).toBe(2);
        expect(constant.Procent).toBe(0);
    });

    test('Retake overwrites answers and results in place without deleting forum comments', async () => {
        const comment = await prisma.komentarz.create({
            data: {
                KomentarzWartoscTekstowa: "Komentarz przed ponownym podejściem",
                UczestnictwoId: firstAttemptId,
                UzytkownikId: userId,
            },
        });

        const retakeAttemptId = await submitTestDB(userId, {
            testId,
            startedAt: new Date(Date.now() - 5_000).toISOString(),
            answers: {
                [questions[0].PytanieId]: pickAnswer(0, "Min"),
                [questions[1].PytanieId]: pickAnswer(1, "Opcja B"),
                [questions[2].PytanieId]: pickAnswer(2, "Niska"),
            },
        });

        expect(retakeAttemptId).toBe(firstAttemptId);

        const updatedMixed = await prisma.wynikProfilu.findFirstOrThrow({
            where: { UczestnictwoId: retakeAttemptId, ProfilId: profileIds["Profil Mieszany"] },
        });
        expect(updatedMixed.Punkty).toBe(-1);
        expect(updatedMixed.Procent).toBe(0);

        const preservedComment = await prisma.komentarz.findUnique({
            where: { KomentarzId: comment.KomentarzId },
        });
        expect(preservedComment).not.toBeNull();
        expect(preservedComment?.KomentarzWartoscTekstowa).toBe("Komentarz przed ponownym podejściem");
    });

    test('Resolves latest published version for an archived test in getLatestPublishedTestId', async () => {
        await prisma.test.update({
            where: { TestId: testId },
            data: { Stan: StanTestu.ARCHIWUM },
        });

        const v2 = await createTest(
            {
                name: `Test POMP ${suffix} v2`,
                description: null,
                categories: [{ name: "Testy Osobowościowe", description: null }],
                profiles: [{ name: "Profil Mieszany", description: null }],
                questions: [
                    {
                        text: "Nowe pytanie",
                        description: null,
                        answers: [
                            { text: "Nie", profiles: [{ profile: "Profil Mieszany", weight: 0 }] },
                            { text: "Tak", profiles: [{ profile: "Profil Mieszany", weight: 1 }] },
                        ],
                    },
                ],
            },
            adminId,
            { status: StanTestu.OPUBLIKOWANY, version: 2, parentTestId: testId }
        );
        createdTestIds.push(v2.TestId);

        const latestId = await getLatestPublishedTestId(testId);
        expect(latestId).toBe(v2.TestId);
    });
});