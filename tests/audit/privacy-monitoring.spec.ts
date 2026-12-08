import { test, expect } from '@playwright/test';
import prisma from '@/lib/prisma';
import { BASE_URL, TEST_ACCOUNTS, loginAs } from '../e2e-tests/helpers/auth';

let userId = "";
let adminId = "";
let adminDisplayName: string | null = null;
let monitoredTestId = "";

test.describe('Testing Profile Privacy & Anonymous Monitoring (WF-08, WNF-03)', () => {
    test.beforeAll(async () => {
        const [user, admin, testWithAttempts] = await Promise.all([
            prisma.uzytkownik.findUniqueOrThrow({ where: { Email: TEST_ACCOUNTS.user.email } }),
            prisma.uzytkownik.findUniqueOrThrow({ where: { Email: TEST_ACCOUNTS.admin.email } }),
            prisma.test.findFirst({
                where: { Uczestnictwa: { some: { CzyZakonczono: true } } },
                select: { TestId: true },
            }),
        ]);

        userId = user.UzytkownikId;
        adminId = admin.UzytkownikId;
        adminDisplayName = admin.Imie;

        if (!testWithAttempts) {
            throw new Error("No test with completed attempts found for monitoring audit.");
        }

        monitoredTestId = testWithAttempts.TestId;
    });

    test('Hides email, edit controls and attempt history on another user profile', async ({ page }) => {
        await loginAs(page, 'user');
        await page.goto(`${BASE_URL}/profile/${adminId}`);

        if (adminDisplayName) {
            await expect(page.getByText(adminDisplayName)).toBeVisible();
        }
        await expect(page.getByText(/Edytuj profil/i)).toBeHidden();
        await expect(page.getByText("Twoje rozwiązane testy")).toBeHidden();
        await expect(page.getByText("Widoczne tylko dla Ciebie")).toBeHidden();
        await expect(page.getByText(TEST_ACCOUNTS.admin.email)).toBeHidden();

        const html = await page.content();
        expect(html).not.toContain(TEST_ACCOUNTS.admin.email);
    });

    test('Displays only anonymized aggregates in admin monitoring without respondent PII', async ({ page }) => {
        const capturedPayloads: string[] = [];

        page.on("response", async (res) => {
            const contentType = res.headers()["content-type"] ?? "";
            if (res.url().includes("/admin") && (contentType.includes("text/html") || contentType.includes("text/x-component"))) {
                capturedPayloads.push(await res.text());
            }
        });

        await loginAs(page, 'admin');
        await page.goto(`${BASE_URL}/admin/monitoring`);

        const monitoringLink = page.locator(`a[href*="${monitoredTestId}"]`).first();
        if (await monitoringLink.isVisible({ timeout: 3000 }).catch(() => false)) {
            await monitoringLink.click();
        } else {
            await page.goto(`${BASE_URL}/admin/monitoring/${monitoredTestId}`);
        }

        await expect(page.getByText("Dane zanonimizowane")).toBeVisible();
        await expect(page.getByText("Podejścia")).toBeVisible();
        await expect(page.getByText("Rozkład ocen")).toBeVisible();

        const domContent = await page.content();
        const combinedAuditText = [domContent, ...capturedPayloads].join("\n");

        expect(combinedAuditText).not.toContain(TEST_ACCOUNTS.user.email);
        expect(combinedAuditText).not.toContain(userId);
    });
});