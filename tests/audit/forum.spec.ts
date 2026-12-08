import { test, expect } from '@playwright/test';
import prisma from '@/lib/prisma';
import { BASE_URL, TEST_ACCOUNTS, login, loginAs } from '../e2e-tests/helpers/auth';

const FRESH_USER = { email: "erik@test.com", password: "test1234" };

let forumUrl = "";

test.describe('Testing Forum permissions & moderation (WF-07)', () => {
    test.beforeAll(async () => {
        const userAttempt = await prisma.uczestnictwo.findFirst({
            where: {
                Uzytkownik: { Email: TEST_ACCOUNTS.user.email },
                CzyZakonczono: true,
            },
            select: { TestId: true },
        });

        if (!userAttempt) {
            throw new Error(`No completed attempt found for ${TEST_ACCOUNTS.user.email}.`);
        }

        forumUrl = `${BASE_URL}/tests/${userAttempt.TestId}/forum`;
    });

    test.afterAll(async () => {
        await prisma.komentarz.deleteMany({
            where: {
                KomentarzWartoscTekstowa: { startsWith: "Wątek testowy " },
            },
        });
    });

    test('Blocks posting top-level comments for user without completed attempt', async ({ page }) => {
        await page.goto(`${BASE_URL}/login`);
        await login(page, FRESH_USER.email, FRESH_USER.password);
        await expect(page).toHaveURL(`${BASE_URL}/`);

        await page.goto(forumUrl);
        await expect(page.getByPlaceholder("Zostaw opinię o teście...")).toBeHidden();
        await expect(page.getByRole("button", { name: "Dodaj komentarz" })).toBeHidden();
    });

    test('Allows posting, replying, editing own comment and admin cascade deletion', async ({ browser }) => {
        test.setTimeout(60_000);

        const uniqueRoot = `Wątek testowy ${Date.now()}`;
        const editedRoot = `${uniqueRoot} (edytowany)`;
        const uniqueReply = `Odpowiedź admina ${Date.now()}`;

        const userContext = await browser.newContext();
        const userPage = await userContext.newPage();
        await loginAs(userPage, 'user');
        await userPage.goto(forumUrl);

        await userPage.getByPlaceholder("Zostaw opinię o teście...").fill(uniqueRoot);
        await userPage.getByRole("button", { name: "Dodaj komentarz" }).click();
        await expect(userPage.locator('p', { hasText: uniqueRoot })).toBeVisible();

        const rootCard = userPage.locator('p', { hasText: uniqueRoot }).locator('..');
        await rootCard.getByRole('button', { name: 'Edytuj', exact: true }).click();

        const editTextarea = userPage.locator('textarea:not([placeholder="Zostaw opinię o teście..."])').first();
        await editTextarea.fill(editedRoot);
        await editTextarea.locator('..').getByRole('button', { name: 'Zapisz', exact: true }).click();
        await expect(userPage.locator('p', { hasText: editedRoot })).toBeVisible();

        const adminContext = await browser.newContext();
        const adminPage = await adminContext.newPage();
        await loginAs(adminPage, 'admin');
        await adminPage.goto(forumUrl);

        const adminRootCard = adminPage.locator('p', { hasText: editedRoot }).locator('..');
        await adminRootCard.getByRole('button', { name: 'Odpowiedz', exact: true }).click();

        const replyTextarea = adminPage.locator('textarea:not([placeholder="Zostaw opinię o teście..."])').first();
        await expect(replyTextarea).toBeVisible();
        await replyTextarea.fill(uniqueReply);
        await replyTextarea.locator('..').getByRole('button', { name: 'Odpowiedz', exact: true }).click();
        await expect(adminPage.locator('p', { hasText: uniqueReply })).toBeVisible();

        await userPage.reload();
        const adminReplyCard = userPage.locator('p', { hasText: uniqueReply }).locator('..');
        await expect(adminReplyCard.getByRole('button', { name: 'Odpowiedz', exact: true })).toBeVisible();
        await expect(adminReplyCard.getByRole('button', { name: 'Edytuj', exact: true })).toBeHidden();
        await expect(adminReplyCard.getByRole('button', { name: 'Usuń', exact: true })).toBeHidden();

        const parentCardForDelete = adminPage.locator('p', { hasText: editedRoot }).locator('..');
        await parentCardForDelete.getByRole('button', { name: 'Usuń', exact: true }).click();

        const confirmBox = parentCardForDelete.locator('span', { hasText: 'Usuń?' }).locator('..');
        await expect(confirmBox).toBeVisible();
        await confirmBox.getByRole('button').first().click();

        await expect(adminPage.locator('p', { hasText: editedRoot })).toBeHidden();
        await expect(adminPage.locator('p', { hasText: uniqueReply })).toBeHidden();

        await userContext.close();
        await adminContext.close();
    });
});