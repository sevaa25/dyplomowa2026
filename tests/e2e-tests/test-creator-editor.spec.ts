import { test, expect } from '@playwright/test';
import { StanTestu } from '@prisma/client';
import prisma from '@/lib/prisma';
import { BASE_URL, TEST_ACCOUNTS, loginAs } from './helpers/auth';

test.describe('Testing Test Creator and Clone & Retire Editor (WF-02, WF-03, WNF-04)', () => {
    test.describe.configure({ mode: 'serial' });

    const suffix = Date.now();
    const testName = `E2E Test Kreator ${suffix}`;
    let createdTestId: string;

    test.afterAll(async () => {
        if (!createdTestId) return;
        await prisma.test.deleteMany({
            where: {
                OR: [{ TestId: createdTestId }, { TestNadrzednyId: createdTestId }],
            },
        });
    });

    test('Blocks empty Step 1, creates test across 3 steps with draft recovery and publishes', async ({ page }) => {
        await loginAs(page, 'admin');
        await page.goto(`${BASE_URL}/admin/tests/create`);

        await page.getByRole('link', { name: /Testy Osobowościowe/i }).click();
        await expect(page).toHaveURL(/\/admin\/tests\/create\/.+/);

        await page.getByRole('button', { name: /Dalej/i }).click();
        await expect(page.getByText("Podaj nazwę testu, przynajmniej 3 litery")).toBeVisible();

        await page.locator('input[name="name"]').fill(testName);

        const profileNameInput = page.locator('input[name="profiles.0.name"]');
        if (!(await profileNameInput.isVisible())) {
            await page.getByRole('button', { name: /Dodaj profil/i }).click();
        }
        await profileNameInput.fill("Analityczność");

        await page.getByRole('button', { name: /Dalej/i }).click();
        await expect(page.getByText("TWORZENIE PYTAŃ")).toBeVisible();

        await page.getByRole('button', { name: /Dodaj pytanie/i }).click();
        await page.getByRole('button', { name: /Dodaj pytanie/i }).click();

        await page.getByRole('button', { name: 'Edytuj' }).first().click();
        await expect(page.getByRole('button', { name: 'Zwiń', exact: true })).toBeVisible();
        const questionInput = page.locator('main').getByRole('textbox').first();
        await expect(questionInput).toHaveValue("Jakieś twierdzenie");
        await questionInput.fill("Pytanie pierwsze E2E");

        await page.reload();
        await expect(page.getByText("TWORZENIE PYTAŃ")).toBeVisible();
        await expect(page.getByText("Pytanie pierwsze E2E")).toBeVisible();

        await page.getByRole('button', { name: /Dalej/i }).click();
        await expect(page.getByText("Rozkład badanych profili")).toBeVisible();

        await page.getByRole('button', { name: /Opublikuj test/i }).click();
        await expect(page.getByText("Potwierdzenie publikacji")).toBeVisible();
        await page.getByRole('button', { name: 'Opublikuj', exact: true }).click();

        await expect(page).toHaveURL(/\/admin\/tests$/);

        const persisted = await prisma.test.findFirst({
            where: { Nazwa: testName },
            select: { TestId: true, Stan: true, Wersja: true },
        });
        expect(persisted).not.toBeNull();
        expect(persisted!.Stan).toBe(StanTestu.OPUBLIKOWANY);
        expect(persisted!.Wersja).toBe(1);

        createdTestId = persisted!.TestId;
    });

    test('Locks question editing for test with submissions and executes Clone & Retire after unlock', async ({ page }) => {
        const user = await prisma.uzytkownik.findUniqueOrThrow({
            where: { Email: TEST_ACCOUNTS.user.email },
            select: { UzytkownikId: true },
        });

        await prisma.uczestnictwo.create({
            data: {
                UzytkownikId: user.UzytkownikId,
                TestId: createdTestId,
                startedAt: new Date(Date.now() - 5_000),
                completedAt: new Date(),
                CzyZakonczono: true,
            },
        });

        await loginAs(page, 'admin');
        await page.goto(`${BASE_URL}/admin/tests/edit/${createdTestId}`);
        await page.getByRole('button', { name: /Dalej/i }).click();

        await expect(page.getByText(/Edycja pytań zablokowana/i)).toBeVisible();
        const unlockBtn = page.getByRole('button', { name: 'Odblokuj edycję pytań' });
        await expect(unlockBtn).toBeVisible();
        await unlockBtn.click();

        await page.getByRole('button', { name: 'Edytuj' }).first().click();
        await expect(page.getByRole('button', { name: 'Zwiń', exact: true })).toBeVisible();
        const questionInput = page.locator('main').getByRole('textbox').first();
        await expect(questionInput).toHaveValue("Pytanie pierwsze E2E");
        await questionInput.fill("Pytanie zmodyfikowane v2");

        await page.getByRole('button', { name: /Dalej/i }).click();
        await expect(page.getByText("Rozkład badanych profili")).toBeVisible();

        await page.getByRole('button', { name: /Opublikuj|Zapisz/i }).first().click();

        const dialog = page.getByRole('alertdialog');
        if (await dialog.isVisible({ timeout: 3000 }).catch(() => false)) {
            await dialog.getByRole('button', { name: /Opublikuj|Zapisz|Potwierdź|Utwórz/i }).last().click();
        }

        await expect(page).toHaveURL(/\/admin\/tests$/);

        const v1 = await prisma.test.findUniqueOrThrow({ where: { TestId: createdTestId } });
        const v2 = await prisma.test.findFirst({
            where: { TestNadrzednyId: createdTestId, Wersja: 2 },
        });

        expect(v1.Stan).toBe(StanTestu.ARCHIWUM);
        expect(v2).not.toBeNull();
        expect(v2!.Stan).toBe(StanTestu.OPUBLIKOWANY);
    });
});