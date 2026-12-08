import { test, expect, type Page } from "@playwright/test";

// Phone-sized touch device; real tap gestures, so the browser fires pointer events as a finger would
test.use({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true });

async function tapAt(page: Page, x: number, y: number) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.synthesizeTapGesture", { x, y, duration: 50 });
  await cdp.detach();
}

test("chart tooltips open on tap and close on a tap elsewhere", async ({ page }) => {
  await page.goto("/demo");
  const map = page.getByRole("img", { name: /World map choropleth/ });
  await map.scrollIntoViewIfNeeded();
  const tooltip = page.getByRole("tooltip");

  // Find a point that really hits a country (bounding-box centres can fall on ocean)
  await expect(map.locator("path[data-tip]").first()).toBeAttached();
  const target = await map.evaluate((svg) => {
    for (const el of svg.querySelectorAll("path[data-tip]")) {
      const r = el.getBoundingClientRect();
      const x = r.x + r.width / 2;
      const y = r.y + r.height / 2;
      if (document.elementFromPoint(x, y) === el) return { x, y };
    }
    throw new Error("no tappable country");
  });

  await tapAt(page, target.x, target.y);
  await expect(tooltip).toBeVisible();

  // Blank map corner (outside the globe outline) closes it
  const mapBox = (await map.boundingBox())!;
  await tapAt(page, mapBox.x + 3, mapBox.y + 3);
  await expect(tooltip).toBeHidden();

  // Re-open, then scrolling closes it
  await tapAt(page, target.x, target.y);
  await expect(tooltip).toBeVisible();
  await page.evaluate(() => window.scrollBy(0, 200));
  await expect(tooltip).toBeHidden();
});
