import { test, expect } from "@playwright/test";

// Runs under the phone/tablet projects in playwright.config.ts (real device profiles: size, DPR, touch, UA)
const PAGES = ["/", "/login", "/register", "/demo", "/privacy"];

for (const path of PAGES) {
  test(`${path} fits the screen and has tappable targets`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    const report = await page.evaluate(() => {
      const small = [...document.querySelectorAll("a, button, input, select, [role=button]")]
        .filter((el) => {
          const box = el.getBoundingClientRect();
          if (!box.width || !box.height) return false;
          // WCAG 2.5.8 exempts links inside a sentence, and the logo passes by spacing
          const inSentence = el.tagName === "A" && getComputedStyle(el).display === "inline";
          return !inSentence && !el.closest("[data-wordmark]") && (box.width < 24 || box.height < 24);
        })
        .map((el) => `${el.tagName} "${(el.textContent || el.getAttribute("aria-label") || "").trim()}"`);
      return { overflow: document.documentElement.scrollWidth - window.innerWidth, small };
    });

    expect(report.overflow, "page scrolls sideways").toBeLessThanOrEqual(0);
    expect(report.small, "touch targets under 24px").toEqual([]);
  });
}

test("demo charts render", async ({ page }) => {
  await page.goto("/demo");
  await expect(page.locator("canvas").first()).toBeVisible(); // globe
  await expect(page.getByRole("img", { name: /World map choropleth/ }).locator("path").first()).toBeAttached();
});
