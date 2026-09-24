import { Page, test, expect } from '@playwright/test';

export async function login(page: Page, email: string, pass: string) {
  await page.getByPlaceholder("Email użytkownika").fill(email);
  await page.getByPlaceholder("Hasło").fill(pass);
  await page.getByRole('button', { name: 'Zaloguj się', exact: true }).click();

}

export async function signup(page: Page, name: string, pass:string, reppass:string, email: string ){

    await page.getByPlaceholder("Imię użytkownika").fill(name);
    await page.getByPlaceholder("Email użytkownika").fill(email);
    await page.getByPlaceholder("Hasło", {exact: true}).fill(pass);
    await page.getByPlaceholder("Powtórz Hasło", {exact: true}).fill(reppass);

    await page.getByRole("button", {name: "Załóż konto"}).click();
}

export async function logout(page: Page) {
  await page.getByRole('button', { name: "Wyloguj się" }).click();
  await expect(page).toHaveURL(/\/login\?callbackUrl=/);
}

test.describe('Testing SignIn functionality', ()=>{

    test.beforeEach(async ({page}) => {
        await page.goto("http://localhost:3000/login");
    })


    test('SignIn w/credentials as a default user', async ({ page }) => {
        await login(page, "testemail1@test.com", "test1234");
        await expect(page).toHaveURL("http://localhost:3000");
        await logout(page);
    });

    test('SignIn w/credentials as an admin', async ({ page }) => {
        await login(page, "testemail2@test.com", "1234test");
        await expect(page).toHaveURL("http://localhost:3000");
        await logout(page);
    });

    test('failed login (no such account)', async({page}) => {
        const uniqueEmail = `testuser_${Date.now()}@test.com`;
        await login(page, uniqueEmail, "12341234");
        await expect(page.getByText("Błędny e-mail lub hasło")).toBeVisible();
    });


})

test.describe('Testing SignUp functionality', ()=> {

    test.beforeEach(async ({page}) => {
        await page.goto("http://localhost:3000/register")
    })

    test('Signing Up Successfully', async ({page}) => {
        const uniqueEmail = `testuser_${Date.now()}@test.com`;

        await signup(page, "TestUser1", "hasło1234", "hasło1234", uniqueEmail);
        await expect(page).toHaveURL("http://localhost:3000");
        await logout(page);

    });

    test('No Username provided', async({page}) => {
        const uniqueEmail = `testuser_${Date.now()}@test.com`;
        await signup(page, "", "hasło1234", "Hasło1234", uniqueEmail);
        await expect(page.getByText("Brak imienia")).toBeVisible();
    })

    test('No email provided / wrong format', async({page}) => {
        await signup(page, "TestUser1", "hasło1234", "hasło1234", "sdsdsdsdsdgmail.com");
        await expect(page.getByText("Nieprawidłowy format maila")).toBeVisible();
    })

    test('Passwords dont match', async ({page}) => {
        const uniqueEmail = `testuser_${Date.now()}@test.com`;
        await signup(page, "TestUser1", "hasło1234", "Hasło1234", uniqueEmail);
        await expect(page.getByText("Hasła muszą być identyczne")).toBeVisible();
        
    });

    test('Email is taken already', async ({page}) => {
        await signup(page, "TestUser1", "hasło1234", "hasło1234", "testemail2@test.com");
        await expect(page.getByText("Ten adres mailowy już jest zajęty")).toBeVisible();
    })

    test('Password is too short', async ({page}) => {
        await signup(page, "TestUser1", "hasło12", "hasło12", "sdsdsdsdsd@gmail.com");
        await expect(page.getByText("Minimalna długość hasła")).toBeVisible();
    });

    test('Few fields are wrong', async ({page}) => {
        await signup(page, "", "hasło123", "hasło123", "sdsdsdsdsdgmail.com");
        await expect(page.getByText("Brak imienia")).toBeVisible();
    })
})