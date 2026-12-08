import { test, expect } from '@playwright/test';
import { StanTestu } from '@prisma/client';
import prisma from '@/lib/prisma';
import createTest from '@/lib/services/test-creator';
import { updateTestDB } from '@/lib/services/update-test';
import { TestDto } from '@/lib/validations/test';
import { getTestById, mapTestToDto } from '@/lib/services/get-test';

function createSampleDto(suffix: number): TestDto {
    return {
        name: `Test Wersjonowanie ${suffix}`,
        description: "Opis pierwotny",
        categories: [{ name: "Testy Osobowościowe", description: null }],
        profiles: [{ name: "Analityczność", description: "Opis pierwotny profilu" }],
        questions: [
            {
                text: "Pytanie bazowe",
                description: null,
                answers: [
                    { text: "Nie", profiles: [{ profile: "Analityczność", weight: 1 }] },
                    { text: "Tak", profiles: [{ profile: "Analityczność", weight: 5 }] },
                ],
            },
        ],
    };
}

test.describe('Testing updateTestDB three versioning paths (Clone & Retire)', () => {
    test.describe.configure({ mode: 'serial' });

    const suffix = Date.now();
    const createdTestIds: string[] = [];
    const createdUserIds: string[] = [];

    let adminId: string;
    let userId: string;
    let currentTestId: string;
    let rootTestId: string;

    test.beforeAll(async () => {
        const admin = await prisma.uzytkownik.create({
            data: { Email: `it_admin_ver_${suffix}@test.com`, Imie: "AdminVer", Rola: "ADMIN" },
        });
        const user = await prisma.uzytkownik.create({
            data: { Email: `it_user_ver_${suffix}@test.com`, Imie: "UserVer", Rola: "USER" },
        });

        adminId = admin.UzytkownikId;
        userId = user.UzytkownikId;
        createdUserIds.push(adminId, userId);

        const created = await createTest(createSampleDto(suffix), adminId, { status: StanTestu.OPUBLIKOWANY });
        currentTestId = created.TestId;
        createdTestIds.push(currentTestId);
    });

    test.afterAll(async () => {
        await prisma.test.deleteMany({ where: { TestId: { in: createdTestIds } } });
        await prisma.uzytkownik.deleteMany({ where: { UzytkownikId: { in: createdUserIds } } });
    });

    test('Path 1: Rebuilds test without cloning when there are no submissions', async () => {
        const updatedDto = createSampleDto(suffix);
        updatedDto.questions[0].answers[1].profiles[0].weight = 10;

        const oldId = currentTestId;
        const result = await updateTestDB(oldId, updatedDto, adminId, StanTestu.OPUBLIKOWANY);

        expect(result.isCloned).toBe(false);
        expect(result.version).toBe(1);
        expect(result.testId).not.toBe(oldId);

        const oldTest = await prisma.test.findUnique({ where: { TestId: oldId } });
        expect(oldTest).toBeNull();

        currentTestId = result.testId;
        rootTestId = result.testId;
        createdTestIds.push(currentTestId);
    });

    test('Path 2: Updates cosmetic fields in place when test has submissions', async () => {
        await prisma.uczestnictwo.create({
            data: {
                UzytkownikId: userId,
                TestId: currentTestId,
                startedAt: new Date(),
                completedAt: new Date(),
                CzyZakonczono: true,
            },
        });

        const existing = await getTestById(currentTestId);
        const cosmeticDto = mapTestToDto(existing!);
        cosmeticDto.name = `Test Kosmetyczny ${suffix}`;
        cosmeticDto.description = "Zmieniony opis";
        cosmeticDto.categories.push({ name: "Testy Motywacyjne", description: null });
        cosmeticDto.profiles[0].description = "Zaktualizowany opis profilu";

        const result = await updateTestDB(currentTestId, cosmeticDto, adminId, StanTestu.OPUBLIKOWANY);

        expect(result.isCloned).toBe(false);
        expect(result.version).toBe(1);
        expect(result.testId).toBe(currentTestId);

        const dbTest = await prisma.test.findUniqueOrThrow({
            where: { TestId: currentTestId },
            include: { Profile: true, KategorieTestu: true },
        });
        expect(dbTest.Nazwa).toBe(`Test Kosmetyczny ${suffix}`);
        expect(dbTest.Stan).toBe(StanTestu.OPUBLIKOWANY);
        expect(dbTest.KategorieTestu).toHaveLength(2);
        expect(dbTest.Profile[0].ProfilOpis).toBe("Zaktualizowany opis profilu");
    });

    test('Path 3: Archives v1 and creates v2 linked to rootParentId on structural edit', async () => {
        const structuralDto = createSampleDto(suffix);
        structuralDto.questions[0].text = "Zmieniona treść pytania w v2";

        const resultV2 = await updateTestDB(currentTestId, structuralDto, adminId, StanTestu.OPUBLIKOWANY);
        createdTestIds.push(resultV2.testId);

        expect(resultV2.isCloned).toBe(true);
        expect(resultV2.version).toBe(2);

        const archivedV1 = await prisma.test.findUniqueOrThrow({ where: { TestId: rootTestId } });
        const createdV2 = await prisma.test.findUniqueOrThrow({ where: { TestId: resultV2.testId } });

        expect(archivedV1.Stan).toBe(StanTestu.ARCHIWUM);
        expect(createdV2.Stan).toBe(StanTestu.OPUBLIKOWANY);
        expect(createdV2.TestNadrzednyId).toBe(rootTestId);

        currentTestId = resultV2.testId;
    });

    test('Keeps flat family hierarchy when cloning v2 into v3 (points to v1 root)', async () => {
        await prisma.uczestnictwo.create({
            data: {
                UzytkownikId: userId,
                TestId: currentTestId,
                startedAt: new Date(),
                completedAt: new Date(),
                CzyZakonczono: true,
            },
        });

        const structuralV3Dto = createSampleDto(suffix);
        structuralV3Dto.questions[0].text = "Zmieniona treść pytania w v3";

        const resultV3 = await updateTestDB(currentTestId, structuralV3Dto, adminId, StanTestu.OPUBLIKOWANY);
        createdTestIds.push(resultV3.testId);

        expect(resultV3.isCloned).toBe(true);
        expect(resultV3.version).toBe(3);

        const createdV3 = await prisma.test.findUniqueOrThrow({ where: { TestId: resultV3.testId } });
        expect(createdV3.TestNadrzednyId).toBe(rootTestId);
    });
});