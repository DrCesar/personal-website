import { expect, test } from "@playwright/test";

const LIGHT_BG = "rgb(255, 255, 255)";
const DARK_BG = "rgb(17, 17, 17)";

test.describe("Theme toggle button", () => {
  test("desktop button fills its full 40x40 nav slot and toggles from edge or center", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    const button = page.locator('button[aria-label="Toggle dark mode"]:visible');
    await expect(button).toHaveCount(1);

    // Regression guard: ThemeToggle's default h-6/w-6 must not override SiteNav's h-10/w-10.
    const geometry = await button.evaluate((el) => {
      const btnRect = el.getBoundingClientRect();
      const parentRect = el.parentElement!.getBoundingClientRect();
      return {
        btnWidth: Math.round(btnRect.width),
        btnHeight: Math.round(btnRect.height),
        parentX: parentRect.x,
        parentY: parentRect.y,
        parentWidth: Math.round(parentRect.width),
        parentHeight: Math.round(parentRect.height),
      };
    });

    expect(geometry.btnWidth).toBe(geometry.parentWidth);
    expect(geometry.btnHeight).toBe(geometry.parentHeight);
    expect(geometry.btnWidth).toBe(40);
    expect(geometry.btnHeight).toBe(40);

    // Initial light mode
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS("background-color", LIGHT_BG);

    // Click near the outer edge of the 40x40 nav slot (inside the 12px rounded-xl
    // corner arc, yet outside the old broken 24x24 center box starting at +8,+8).
    await page.mouse.click(geometry.parentX + 6, geometry.parentY + 6);
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS("background-color", DARK_BG);
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");

    // Verify icon swaps cleanly (moon hidden, sun visible)
    const svgsInDark = await button.locator("svg").evaluateAll((nodes) =>
      nodes.map((n) => getComputedStyle(n).display),
    );
    expect(svgsInDark).toEqual(["none", "block"]);

    // Click again to return to light mode
    await button.click();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS("background-color", LIGHT_BG);
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("light");

    const svgsInLight = await button.locator("svg").evaluateAll((nodes) =>
      nodes.map((n) => getComputedStyle(n).display),
    );
    expect(svgsInLight).toEqual(["block", "none"]);
  });

  test("persists theme across reloads and client-side navigation", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    const button = page.locator('button[aria-label="Toggle dark mode"]:visible');
    await button.click();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);

    // Reload should stay dark
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS("background-color", DARK_BG);

    // Navigate to /writing and verify theme holds and toggles
    await page.locator('aside a[href="/writing"]').click();
    await expect(page).toHaveURL(/\/writing$/);
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS("background-color", DARK_BG);

    // Navigate to /projects/jjharness and toggle back to light
    await page.goto("/projects/jjharness");
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await page.locator('button[aria-label="Toggle dark mode"]:visible').click();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS("background-color", LIGHT_BG);
  });

  test("respects OS dark preference initially and allows overriding to light", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");

    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS("background-color", DARK_BG);

    await page.locator('button[aria-label="Toggle dark mode"]:visible').click();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS("background-color", LIGHT_BG);
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("light");

    // Reload keeps the user's explicit light override despite dark OS preference
    await page.reload();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS("background-color", LIGHT_BG);
  });

  test("works on mobile viewport header", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    const button = page.locator('button[aria-label="Toggle dark mode"]:visible');
    await expect(button).toHaveCount(1);

    const box = await button.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.round(box!.width)).toBe(36);
    expect(Math.round(box!.height)).toBe(36);

    await button.click();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(page.locator("body")).toHaveCSS("background-color", DARK_BG);

    await page.reload();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  });
});
