import { Page, test, expect } from '@playwright/test';
import prisma from '@/lib/prisma';
import { BASE_URL, TEST_ACCOUNTS, loginAs } from '../e2e-tests/helpers/auth';

let userProfileUrl = "";
let takeTestUrl = "";
let originalProfile: { Imie: string | null; Avatar: string | null } | null = null;

async function startTestIfOnIntro(page: Page) {
    const startBtn = page.getByRole('button', { name: 'Dalej' });
    try {
        await startBtn.waitFor({ state: 'visible', timeout: 5000 });
        await startBtn.click();
    } catch {

    }
}

function createLargePngBuffer(sizeInBytes = 20_000): Buffer {
    const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const padding = Buffer.alloc(sizeInBytes - pngSignature.length, 0x41);
    return Buffer.concat([pngSignature, padding]);
}

test.describe('Testing Session Cookie Size & Trust Boundary (WNF-02, WNF-03)', () => {
    test.beforeAll(async () => {
        const [user, publishedTest] = await Promise.all([
            prisma.uzytkownik.findUniqueOrThrow({
                where: { Email: TEST_ACCOUNTS.user.email },
                select: { UzytkownikId: true, Imie: true, Avatar: true },
            }),
            prisma.test.findFirst({
                where: { Stan: "OPUBLIKOWANY" },
                select: { TestId: true },
            }),
        ]);

        originalProfile = { Imie: user.Imie, Avatar: user.Avatar };
        userProfileUrl = `${BASE_URL}/profile/${user.UzytkownikId}`;

        if (!publishedTest) {
            throw new Error("No published test found in database.");
        }

        takeTestUrl = `${BASE_URL}/tests/${publishedTest.TestId}`;
    });

    test.afterAll(async () => {
        if (originalProfile) {
            await prisma.uzytkownik.update({
                where: { Email: TEST_ACCOUNTS.user.email },
                data: { Imie: originalProfile.Imie, Avatar: originalProfile.Avatar },
            });
        }
    });

    test('Keeps JWT session cookie under 1 KiB without HTTP 431 after avatar & name update', async ({ page, context }) => {
        const statusCodes: number[] = [];
        page.on("response", (res) => statusCodes.push(res.status()));

        await loginAs(page, 'user');
        await page.goto(userProfileUrl);

        const updatedName = `Tester_${Date.now().toString().slice(-4)}`;
        await page.locator('a, button').filter({ hasText: /Edytuj profil/i }).first().click();

        await page.locator('input[type="file"]').setInputFiles({
            name: "large-avatar.png",
            mimeType: "image/png",
            buffer: createLargePngBuffer(20_000),
        });

        const dialog = page.getByRole('dialog').first();
        const editScope = (await dialog.isVisible()) ? dialog : page.locator('main');
        const nameInput = editScope
            .locator('input:not([type="file"]):not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="email"]):not([disabled])')
            .first();
        await nameInput.fill(updatedName);
        await page.getByRole("button", { name: /Zapisz/i }).click();

        await expect(page.locator("header, nav").getByText(updatedName)).toBeVisible();
        await page.goto(`${BASE_URL}/tests`);

        expect(statusCodes).not.toContain(431);

        const cookies = await context.cookies();
        const sessionCookies = cookies.filter((c) => c.name.includes("session-token"));

        expect(sessionCookies).toHaveLength(1);
        const cookieByteSize = Buffer.byteLength(`${sessionCookies[0].name}=${sessionCookies[0].value}`, "utf8");
        console.log(`JWT session cookie size: ${cookieByteSize} B`);
        expect(cookieByteSize).toBeLessThan(1024);
    });

    test('Never exposes scoring weights in HTML or RSC payloads while taking a test', async ({ page }) => {
        const payloads: string[] = [];

        page.on("response", async (res) => {
            const contentType = res.headers()["content-type"] ?? "";
            if (
                res.url().includes("/tests/") &&
                (contentType.includes("text/html") || contentType.includes("text/x-component") || contentType.includes("application/json"))
            ) {
                payloads.push(await res.text());
            }
        });

        await loginAs(page, 'user');
        await page.goto(takeTestUrl);
        await startTestIfOnIntro(page);
        await expect(page.getByText(/Pytanie 1 z/i)).toBeVisible();

        const combined = [await page.content(), ...payloads].join("\n");

        expect(combined).not.toContain("WartoscStopniaPowiazania");
        expect(combined).not.toContain("PowiazaniaOdpowiedziZProfilem");
    });
});