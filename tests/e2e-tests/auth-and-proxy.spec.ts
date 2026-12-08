import { test, expect } from '@playwright/test';
import { BASE_URL, TEST_ACCOUNTS, login, loginAs } from './helpers/auth';

test.describe('Testing Auth and Proxy route protection (WF-01)', () => {
    const protectedPaths = ['/', '/profile', '/admin', '/admin/tests', '/tests'];

    for (const path of protectedPaths) {
        test(`Redirects unauthenticated user from ${path} to /login with callbackUrl`, async ({ page }) => {
            await page.goto(`${BASE_URL}${path}`);

            await expect(page).toHaveURL(new RegExp(`/login\\?callbackUrl=${encodeURIComponent(path)}`));
        });
    }

    test('Rejects invalid credentials and keeps user on /login', async ({ page }) => {
        await page.goto(`${BASE_URL}/login`);
        await login(page, `nonexistent_${Date.now()}@test.com`, "wrongpassword123");

        await expect(page).toHaveURL(/\/login/);
        await expect(page.getByText(/błędn|nieprawidłow|nie znaleziono/i)).toBeVisible();
    });

    test('Redirects logged-in USER away from /login and blocks /admin routes', async ({ page }) => {
        await loginAs(page, 'user');

        await page.goto(`${BASE_URL}/login`);
        await expect(page).toHaveURL(`${BASE_URL}/`);

        await page.goto(`${BASE_URL}/admin/tests`);
        await expect(page).toHaveURL(`${BASE_URL}/`);

        await page.goto(`${BASE_URL}/admin/tests/create`);
        await expect(page).toHaveURL(`${BASE_URL}/`);
    });

    test('Allows logged-in ADMIN to access /admin/tests', async ({ page }) => {
        await loginAs(page, 'admin');

        await page.goto(`${BASE_URL}/admin/tests`);
        await expect(page).toHaveURL(`${BASE_URL}/admin/tests`);
    });
});