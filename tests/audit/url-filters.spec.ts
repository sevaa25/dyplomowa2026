import { Page, test, expect } from '@playwright/test';
import prisma from '@/lib/prisma';
import { BASE_URL, TEST_ACCOUNTS, loginAs } from '../e2e-tests/helpers/auth';

let testId = "";
let userId = "";

async function startTestIfOnIntro(page: Page) {
    const startBtn = page.getByRole('button', { name: 'Dalej' });
    try {
        await startBtn.waitFor({ state: 'visible', timeout: 5000 });
        await startBtn.click();
    } catch {

    }
}

test.describe('Testing URL SearchParams Filtering & Responsive Layout (WNF-04)', () => {
    test.beforeAll(async () => {
        const [user, publishedTest] = await Promise.all([
            prisma.uzytkownik.findUniqueOrThrow({
                where: { Email: TEST_ACCOUNTS.user.email },
                select: { UzytkownikId: true },
            }),
            prisma.test.findFirst({
                where: { Stan: "OPUBLIKOWANY" },
                select: { TestId: true },
            }),
        ]);

        userId = user.UzytkownikId;

        if (!publishedTest) {
            throw new Error("No published test found in database.");
        }

        testId = publishedTest.TestId;
    });

    test('Persists catalog search filter in URL searchParams across reload', async ({ page }) => {
        await loginAs(page, 'user');
        await page.goto(`${BASE_URL}/tests`);

        const searchInput = page.getByPlaceholder("Nazwa testu...");
        await searchInput.fill("Demonstracyjny");
        await page.getByRole("button", { name: "Szukaj", exact: true }).click();

        await expect(page).toHaveURL(/\?.*Demonstracyjny/i);
        const filteredUrl = page.url();

        await expect(page.getByText("Test Demonstracyjny (Wszystkie Formaty)")).toBeVisible();
        await expect(page.getByText("Cognitive Reflection Test (CRT-3)")).toBeHidden();

        await page.reload();
        await expect(page).toHaveURL(filteredUrl);
        await expect(searchInput).toHaveValue(/Demonstracyjny/i);
        await expect(page.getByText("Test Demonstracyjny (Wszystkie Formaty)")).toBeVisible();
    });

    const responsiveRoutes = [
        { name: "Home", getPath: () => "/" },
        { name: "Test Catalog", getPath: () => "/tests" },
        { name: "Test Taking", getPath: () => `/tests/${testId}`, needsStart: true },
        { name: "User Profile", getPath: () => `/profile/${userId}` },
    ];

    for (const route of responsiveRoutes) {
        test(`Renders without horizontal overflow on tablet viewport (768x1024): ${route.name}`, async ({ page }) => {
            await page.setViewportSize({ width: 768, height: 1024 });
            await loginAs(page, 'user');
            await page.goto(`${BASE_URL}${route.getPath()}`);
            if (route.needsStart) {
                await startTestIfOnIntro(page);
            }
            await page.waitForLoadState("networkidle");

            const metrics = await page.evaluate(() => ({
                scrollWidth: document.documentElement.scrollWidth,
                clientWidth: document.documentElement.clientWidth,
            }));

            expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
        });
    }
});