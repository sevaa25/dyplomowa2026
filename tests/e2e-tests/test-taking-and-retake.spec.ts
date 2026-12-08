import { Page, test, expect } from '@playwright/test';
import { StanTestu } from '@prisma/client';
import prisma from '@/lib/prisma';
import createTest from '@/lib/services/test-creator';
import { generateLikertQuestion, generateSelfRatingQuestion } from '@/lib/services/test-questions-utilities';
import { BASE_URL, TEST_ACCOUNTS, loginAs } from './helpers/auth';

async function startTestIfOnIntro(page: Page) {
    const startBtn = page.getByRole('button', { name: 'Dalej' });
    try {
        await startBtn.waitFor({ state: 'visible', timeout: 5000 });
        await startBtn.click();
    } catch {

    }
}

async function submitTestAttempt(page: Page) {
    await page.getByRole('button', { name: 'Zakończ', exact: true }).click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog.getByText("Zakończenie testu")).toBeVisible();
    await dialog.getByRole('button', { name: 'Zakończ', exact: true }).click();
}

test.describe('Testing Test Taking, Results, Rating and Retake (WF-04, WF-05, WF-06)', () => {
    test.describe.configure({ mode: 'serial' });

    const suffix = Date.now();
    const createdTestIds: string[] = [];
    const commentText = `Komentarz przed retake ${suffix}`;

    let adminId: string;
    let testId: string;
    let resultsUrl: string;

    test.beforeAll(async () => {
        const admin = await prisma.uzytkownik.findUniqueOrThrow({
            where: { Email: TEST_ACCOUNTS.admin.email },
            select: { UzytkownikId: true },
        });
        adminId = admin.UzytkownikId;

        const created = await createTest(
            {
                name: `E2E Test Rozwiązywanie ${suffix}`,
                description: "Test do weryfikacji E2E",
                categories: [{ name: "Testy Osobowościowe", description: null }],
                profiles: [{ name: "Analityczność", description: "Opis profilu" }],
                questions: [
                    generateLikertQuestion({
                        question: "Pytanie Likerta E2E",
                        profileName: "Analityczność",
                    }),
                    generateSelfRatingQuestion({
                        question: "Pytanie numeryczne E2E",
                        profileName: "Analityczność",
                    }),
                ],
            },
            adminId,
            { status: StanTestu.OPUBLIKOWANY }
        );

        testId = created.TestId;
        createdTestIds.push(testId);
    });

    test.afterAll(async () => {
        await prisma.test.deleteMany({ where: { TestId: { in: createdTestIds } } });
    });

    test('Renders auto-selected layouts, persists progress on reload, computes POMP and saves rating', async ({ page }) => {
        await loginAs(page, 'user');
        await page.goto(`${BASE_URL}/tests/${testId}`);
        await startTestIfOnIntro(page);

        await expect(page.getByText("Pytanie Likerta E2E")).toBeVisible();
        await expect(page.getByText("Pytanie numeryczne E2E")).toBeVisible();

        await page.getByText("Zdecydowanie się zgadzam", { exact: true }).click();
        await expect(page.getByText(/Odpowiedzi:\s*1\s*\/\s*2/i)).toBeVisible();

        await page.reload();
        await expect(page.getByText(/Odpowiedzi:\s*1\s*\/\s*2/i)).toBeVisible();

        await page.getByRole('button', { name: '7', exact: true }).click();
        await submitTestAttempt(page);

        await expect(page).toHaveURL(new RegExp(`/tests/${testId}/results/`));
        await expect(page.getByRole('heading', { name: "WYNIKI TESTU" })).toBeVisible();
        await expect(page.getByText("100%").first()).toBeVisible();
        resultsUrl = page.url();

        const ratingSection = page.locator('div', { has: page.getByRole('button') }).filter({ hasText: 'Oceń ten test' }).last();
        const starButtons = ratingSection.getByRole('button');
        await starButtons.nth(3).click();
        await expect(page.getByText(/4|ocen/i).first()).toBeVisible();
    });

    test('Overwrites POMP results on retake while keeping existing forum comment intact', async ({ page }) => {
        await loginAs(page, 'user');
        await page.goto(resultsUrl);

        await page.getByRole('link', { name: /Przejdź do forum i komentarzy/i }).click();
        await expect(page.getByRole('heading', { name: "FORUM TESTU" })).toBeVisible();

        await page.getByPlaceholder("Zostaw opinię o teście...").fill(commentText);
        await page.getByRole('button', { name: /Dodaj komentarz/i }).click();
        await expect(page.getByText(commentText)).toBeVisible();

        await page.goto(resultsUrl);
        await page.getByRole('button', { name: /Rozwiąż ponownie/i }).click();

        await page.getByRole('button', { name: /Kontynuuj|Potwierdź|Rozwiąż ponownie/i }).last().click();
        await expect(page).toHaveURL(new RegExp(`/tests/${testId}$`));
        await startTestIfOnIntro(page);

        await page.getByText("Zdecydowanie się nie zgadzam", { exact: true }).click();
        await page.getByRole('button', { name: '1', exact: true }).click();
        await submitTestAttempt(page);

        await expect(page).toHaveURL(new RegExp(`/tests/${testId}/results/`));
        await expect(page.getByRole('heading', { name: "WYNIKI TESTU" })).toBeVisible();
        await expect(page.getByText("0%").first()).toBeVisible();

        await page.getByRole('link', { name: /Przejdź do forum i komentarzy/i }).click();
        await expect(page.getByText(commentText)).toBeVisible();
    });

    test('Redirects retake of archived version to the latest published version', async ({ page }) => {
        await prisma.test.update({
            where: { TestId: testId },
            data: { Stan: StanTestu.ARCHIWUM },
        });

        const v2 = await createTest(
            {
                name: `E2E Test Rozwiązywanie ${suffix} v2`,
                description: null,
                categories: [{ name: "Testy Osobowościowe", description: null }],
                profiles: [{ name: "Analityczność", description: null }],
                questions: [
                    generateLikertQuestion({
                        question: "Pytanie v2",
                        profileName: "Analityczność",
                    }),
                ],
            },
            adminId,
            { status: StanTestu.OPUBLIKOWANY, version: 2, parentTestId: testId }
        );
        createdTestIds.push(v2.TestId);

        await loginAs(page, 'user');
        await page.goto(resultsUrl);
        await page.getByRole('button', { name: /Rozwiąż najnowszą wersję/i }).click();

        const confirmBtn = page.getByRole('alertdialog').getByRole('button', { name: /Kontynuuj|Potwierdź|Rozwiąż/i }).last();
        try {
            await confirmBtn.waitFor({ state: 'visible', timeout: 2000 });
            await confirmBtn.click();
        } catch {
            // Direct redirect when v2 has not been taken yet
        }

        await expect(page).toHaveURL(new RegExp(`/tests/${v2.TestId}$`));
    });
});