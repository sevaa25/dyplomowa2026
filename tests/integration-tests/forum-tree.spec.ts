import { test, expect } from '@playwright/test';
import { StanTestu } from '@prisma/client';
import prisma from '@/lib/prisma';
import createTest from '@/lib/services/test-creator';
import { getForumContext } from '@/lib/services/forum';

test.describe('Testing Forum tree reconstruction and cascade deletion', () => {
    test.describe.configure({ mode: 'serial' });

    const suffix = Date.now();
    const createdTestIds: string[] = [];
    const createdUserIds: string[] = [];

    let testId: string;
    let participantId: string;
    let outsiderId: string;
    let attemptId: string;
    let rootOldId: string;
    let replyLevel1Id: string;
    let replyLevel2Id: string;

    test.beforeAll(async () => {
        const participant = await prisma.uzytkownik.create({
            data: { Email: `it_forum_user_${suffix}@test.com`, Imie: null, Rola: "USER" },
        });
        const outsider = await prisma.uzytkownik.create({
            data: { Email: `it_forum_outsider_${suffix}@test.com`, Imie: "Outsider", Rola: "USER" },
        });

        participantId = participant.UzytkownikId;
        outsiderId = outsider.UzytkownikId;
        createdUserIds.push(participantId, outsiderId);

        const created = await createTest(
            {
                name: `Test Forum ${suffix}`,
                description: null,
                categories: [{ name: "Testy Osobowościowe", description: null }],
                profiles: [{ name: "Profil Forum", description: null }],
                questions: [
                    {
                        text: "Pytanie testowe",
                        description: null,
                        answers: [
                            { text: "Nie", profiles: [{ profile: "Profil Forum", weight: 0 }] },
                            { text: "Tak", profiles: [{ profile: "Profil Forum", weight: 1 }] },
                        ],
                    },
                ],
            },
            participantId,
            { status: StanTestu.OPUBLIKOWANY }
        );

        testId = created.TestId;
        createdTestIds.push(testId);

        const attempt = await prisma.uczestnictwo.create({
            data: {
                UzytkownikId: participantId,
                TestId: testId,
                startedAt: new Date(),
                completedAt: new Date(),
                CzyZakonczono: true,
            },
        });
        attemptId = attempt.UczestnictwoId;

        const baseTime = Date.now();

        const rootOld = await prisma.komentarz.create({
            data: {
                KomentarzWartoscTekstowa: "Wątek starszy",
                UczestnictwoId: attemptId,
                UzytkownikId: participantId,
                createdAt: new Date(baseTime - 40_000),
            },
        });
        rootOldId = rootOld.KomentarzId;

        const reply1 = await prisma.komentarz.create({
            data: {
                KomentarzWartoscTekstowa: "Odpowiedź poziom 1 (pierwsza)",
                UczestnictwoId: attemptId,
                UzytkownikId: participantId,
                KomentarzNadrzednyId: rootOldId,
                createdAt: new Date(baseTime - 30_000),
            },
        });
        replyLevel1Id = reply1.KomentarzId;

        const reply2 = await prisma.komentarz.create({
            data: {
                KomentarzWartoscTekstowa: "Odpowiedź poziom 2",
                UczestnictwoId: attemptId,
                UzytkownikId: participantId,
                KomentarzNadrzednyId: replyLevel1Id,
                createdAt: new Date(baseTime - 20_000),
            },
        });
        replyLevel2Id = reply2.KomentarzId;

        await prisma.komentarz.create({
            data: {
                KomentarzWartoscTekstowa: "Odpowiedź poziom 1 (druga)",
                UczestnictwoId: attemptId,
                UzytkownikId: participantId,
                KomentarzNadrzednyId: rootOldId,
                createdAt: new Date(baseTime - 10_000),
            },
        });

        await prisma.komentarz.create({
            data: {
                KomentarzWartoscTekstowa: "Wątek nowszy",
                UczestnictwoId: attemptId,
                UzytkownikId: participantId,
                createdAt: new Date(baseTime),
            },
        });
    });

    test.afterAll(async () => {
        await prisma.test.deleteMany({ where: { TestId: { in: createdTestIds } } });
        await prisma.uzytkownik.deleteMany({ where: { UzytkownikId: { in: createdUserIds } } });
    });

    test('Reconstructs 3-level tree with newest roots first and chronological replies', async () => {
        const context = await getForumContext(testId, participantId);

        expect(context).not.toBeNull();
        expect(context!.totalComments).toBe(5);
        expect(context!.canPostTopLevel).toBe(true);
        expect(context!.comments).toHaveLength(2);

        expect(context!.comments[0].text).toBe("Wątek nowszy");
        expect(context!.comments[1].text).toBe("Wątek starszy");

        const olderRoot = context!.comments[1];
        expect(olderRoot.authorName).toBe(`it_forum_user_${suffix}@test.com`);
        expect(olderRoot.replies).toHaveLength(2);
        expect(olderRoot.replies[0].text).toBe("Odpowiedź poziom 1 (pierwsza)");
        expect(olderRoot.replies[1].text).toBe("Odpowiedź poziom 1 (druga)");

        expect(olderRoot.replies[0].replies).toHaveLength(1);
        expect(olderRoot.replies[0].replies[0].text).toBe("Odpowiedź poziom 2");
    });

    test('Disables top-level posting for user who has not taken the test', async () => {
        const context = await getForumContext(testId, outsiderId);

        expect(context).not.toBeNull();
        expect(context!.canPostTopLevel).toBe(false);
    });

    test('Cascades deletion of parent comment to all nested replies', async () => {
        await prisma.komentarz.delete({ where: { KomentarzId: rootOldId } });

        const remainingNested = await prisma.komentarz.findMany({
            where: { KomentarzId: { in: [replyLevel1Id, replyLevel2Id] } },
        });
        expect(remainingNested).toHaveLength(0);

        const context = await getForumContext(testId, participantId);
        expect(context!.totalComments).toBe(1);
        expect(context!.comments[0].text).toBe("Wątek nowszy");
    });
});