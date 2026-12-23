import { expect, test } from "@playwright/test";

const ROUTES = [
  "/projects/jjharness",
  "/projects/jjharness/design/architecture",
];

test.describe("Reading progress bar", () => {
  for (const route of ROUTES) {
    test(`renders and tracks scroll progress on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 640 });
      await page.goto(route);

      const container = page.locator("[data-reading-progress]");
      const bar = container.locator("> div");

      await expect(container).toHaveCount(1);
      await expect(page.locator("article")).toHaveCount(1);

      const containerBox = await container.boundingBox();
      expect(containerBox).not.toBeNull();
      expect(Math.round(containerBox!.y)).toBe(0);
      expect(containerBox!.height).toBeGreaterThanOrEqual(3);

      // Verify the page is scrollable enough to test progress transitions
      const metrics = await page.evaluate(() => ({
        scrollHeight: document.documentElement.scrollHeight,
        innerHeight: window.innerHeight,
      }));
      expect(metrics.scrollHeight).toBeGreaterThan(metrics.innerHeight);

      // At the top, width starts near 0%
      const startWidth = await bar.evaluate(
        (el) => parseFloat(el.style.width || "0"),
      );
      expect(startWidth).toBeLessThanOrEqual(5);

      // Scroll halfway down and expect progress bar to visibly advance
      const halfScroll = Math.round(
        (metrics.scrollHeight - metrics.innerHeight) / 2,
      );
      await page.evaluate((y) => window.scrollTo(0, y), halfScroll);
      await expect
        .poll(() =>
          bar.evaluate((el) => parseFloat(el.style.width || "0")),
        )
        .toBeGreaterThan(15);

      const midBarBox = await bar.boundingBox();
      expect(midBarBox).not.toBeNull();
      expect(midBarBox!.width).toBeGreaterThan(50);

      // Scroll to the bottom and expect progress bar to reach ~100%
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
      );
      await expect
        .poll(() =>
          bar.evaluate((el) => parseFloat(el.style.width || "0")),
        )
        .toBeGreaterThanOrEqual(95);

      // Scroll back to the top and expect reset to 0%
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect
        .poll(() =>
          bar.evaluate((el) => parseFloat(el.style.width || "0")),
        )
        .toBeLessThanOrEqual(5);
    });
  }
});
