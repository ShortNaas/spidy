import { test, expect, request, type Page } from "@playwright/test";

const password = "StrongPassword123!";

async function signIn(page: Page, email: string) {
  // The bug: after logging out, this button came back stuck on "Authenticating..." until a reload
  const button = page.getByRole("button", { name: "Sign in" });
  await expect(button).toBeEnabled();
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await button.click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
}

// Writes users to the database: "register" in the title keeps it out of local runs against production
test("register two accounts, then sign in, log out and sign in as the other without reloading", async ({
  page,
  baseURL,
}) => {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const [first, second] = [`switch-a-${id}@example.com`, `switch-b-${id}@example.com`];

  // Own context, so the register cookies never reach the page
  const api = await request.newContext({ baseURL });
  for (const email of [first, second]) {
    expect((await api.post("/api/auth/register", { data: { email, password } })).ok()).toBe(true);
  }
  await api.dispose();

  await page.goto("/login");
  await signIn(page, first);

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await signIn(page, second);
});
