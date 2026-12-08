import { Page, expect } from '@playwright/test';

export const BASE_URL = "http://localhost:3000";

export const TEST_ACCOUNTS = {
    admin: {
        email: "testemail2@test.com",
        password: "1234test",
    },
    user: {
        email: "testemail1@test.com",
        password: "test1234",
    },
};

export async function login(page: Page, email: string, password: string) {
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole('button', { name: 'Zaloguj się', exact: true }).click();
}

export async function loginAs(page: Page, role: keyof typeof TEST_ACCOUNTS) {
    const account = TEST_ACCOUNTS[role];
    await page.goto(`${BASE_URL}/login`);
    await login(page, account.email, account.password);
    await expect(page).toHaveURL(`${BASE_URL}/`);
}

export async function logout(page: Page) {
    await page.getByRole('button', { name: /Wyloguj/i }).click();
    await expect(page).toHaveURL(/\/login/);
}