import { test, expect } from '@playwright/test';
import { Prisma, StanTestu } from '@prisma/client';
import prisma from '@/lib/prisma';
import createTest from '@/lib/services/test-creator';
import { submitTestDB } from '@/lib/services/submit-test-take';
import { getTestMonitoringStats } from '@/lib/services/test-monitoring';

test.describe('Testing PostgreSQL integrity constraints, ACID rollback and privacy', () => {
    test.describe.configure({ mode: 'serial' });

    const suffix = Date.now();
    const createdTestIds: string[] = [];
    const createdUserIds: string[] = [];

    let adminId: string;
    let respondentId: string;
    let respondentEmail: string;
    let respondentName: string;
    let testId: string;
    let questionId: string;
    let answerId: string;
    let attemptId: string;

    test.beforeAll(async () => {
        respondentEmail = `tajny_badany_${suffix}@test.com`;
        respondentName = `TajneImie_${suffix}`;

        const admin = await prisma.uzytkownik.create({
            data: { Email: `it_admin_db_${suffix}@test.com`, Imie: "AdminDB", Rola: "ADMIN" },
        });
        const respondent = await prisma.uzytkownik.create({
            data: { Email: respondentEmail, Imie: respondentName, Rola: "USER" },
        });

        adminId = admin.UzytkownikId;
        respondentId = respondent.UzytkownikId;
        createdUserIds.push(adminId, respondentId);

        const created = await createTest(
            {
                name: `Test Integralność ${suffix}`,
                description: null,
                categories: [{ name: "Testy Osobowościowe", description: null }],
                profiles: [{ name: "Profil DB", description: null }],
                questions: [
                    {
                        text: "Pytanie integralności",
                        description: null,
                        answers: [
                            { text: "Nie", profiles: [{ profile: "Profil DB", weight: 1 }] },
                            { text: "Tak", profiles: [{ profile: "Profil DB", weight: 5 }] },
                        ],
                    },
                ],
            },
            adminId,
            { status: StanTestu.OPUBLIKOWANY }
        );

        testId = created.TestId;
        createdTestIds.push(testId);

        const loaded = await prisma.test.findUniqueOrThrow({
            where: { TestId: testId },
            include: { Pytania: { include: { Odpowiedzi: true } } },
        });

        questionId = loaded.Pytania[0].PytanieId;
        answerId = loaded.Pytania[0].Odpowiedzi[1].OdpowiedzId;

        attemptId = await submitTestDB(respondentId, {
            testId,
            startedAt: new Date(Date.now() - 8_000).toISOString(),
            answers: { [questionId]: answerId },
        });

        await prisma.ocena.create({
            data: {
                UczestnictwoId: attemptId,
                OcenaWartoscTekstowa: "5",
            },
        });
    });

    test.afterAll(async () => {
        await prisma.test.deleteMany({ where: { TestId: { in: createdTestIds } } });
        await prisma.uzytkownik.deleteMany({ where: { UzytkownikId: { in: createdUserIds } } });
    });

    test('Rejects duplicate (UczestnictwoId, PytanieId) pair via UNIQUE constraint', async () => {
        let errorCode: string | undefined;

        try {
            await prisma.odpowiedzUzytkownika.create({
                data: {
                    UczestnictwoId: attemptId,
                    PytanieId: questionId,
                    OdpowiedzId: answerId,
                },
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                errorCode = error.code;
            }
        }

        expect(errorCode).toBe("P2002");
    });

    test('Rejects foreign key violation for non-existent TestId', async () => {
        let errorCode: string | undefined;

        try {
            await prisma.uczestnictwo.create({
                data: {
                    UzytkownikId: respondentId,
                    TestId: "00000000-0000-0000-0000-000000000000",
                    startedAt: new Date(),
                    CzyZakonczono: false,
                },
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                errorCode = error.code;
            }
        }

        expect(errorCode).toBe("P2003");
    });

    test('Rolls back entire ACID transaction on failure (no orphaned records)', async () => {
        const orphanName = `Orphan Test ${suffix}`;

        await expect(
            prisma.$transaction(async (tx) => {
                await tx.test.create({
                    data: {
                        Nazwa: orphanName,
                        UzytkownikId: adminId,
                        Stan: StanTestu.BRUDNOPIS,
                        Wersja: 1,
                    },
                });
                throw new Error("Simulated failure inside transaction");
            })
        ).rejects.toThrow("Simulated failure inside transaction");

        const persisted = await prisma.test.findFirst({ where: { Nazwa: orphanName } });
        expect(persisted).toBeNull();
    });

    test('Preserves child version via ON DELETE SET NULL when root test is deleted', async () => {
        const root = await prisma.test.create({
            data: {
                Nazwa: `Root Delete ${suffix}`,
                UzytkownikId: adminId,
                Stan: StanTestu.ARCHIWUM,
                Wersja: 1,
            },
        });
        const child = await prisma.test.create({
            data: {
                Nazwa: `Child Survives ${suffix}`,
                UzytkownikId: adminId,
                Stan: StanTestu.OPUBLIKOWANY,
                Wersja: 2,
                TestNadrzednyId: root.TestId,
            },
        });
        createdTestIds.push(root.TestId, child.TestId);

        await prisma.test.delete({ where: { TestId: root.TestId } });

        const survivingChild = await prisma.test.findUnique({ where: { TestId: child.TestId } });
        expect(survivingChild).not.toBeNull();
        expect(survivingChild?.TestNadrzednyId).toBeNull();
    });

    test('Returns aggregated monitoring stats without any personal respondent data', async () => {
        const stats = await getTestMonitoringStats(testId);
        expect(stats).not.toBeNull();
        expect(stats!.totalAttempts).toBe(1);
        expect(stats!.avgRating).toBe(5);
        expect(stats!.profileStats[0].avgPercent).toBe(100);

        const serialized = JSON.stringify(stats);
        expect(serialized).not.toContain(respondentId);
        expect(serialized).not.toContain(respondentEmail);
        expect(serialized).not.toContain(respondentName);
        expect(serialized).not.toContain(attemptId);
    });

    test('Stores user passwords exclusively as cryptographic hashes', async () => {
        const userWithPassword = await prisma.uzytkownik.findFirst({
            where: { Haslo: { not: null } },
            select: { Haslo: true },
        });

        expect(userWithPassword).not.toBeNull();
        expect(userWithPassword!.Haslo).toMatch(/^\$2[aby]\$\d{2}\$/);
    });
});