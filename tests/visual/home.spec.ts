import { expect, openHome, test } from "../home";

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  for (const colorScheme of ["light", "dark"] as const) {
    const name = `${viewport.width}x${viewport.height}-${colorScheme}`;
    test.describe(name, () => {
      test.use({
        viewport,
        colorScheme,
        hasTouch: viewport.width < 800,
        locale: "zh-CN",
      });

      test("中文首页", async ({ page }) => {
        await openHome(page);
        await expect(page.locator("html")).toHaveAttribute(
          "data-theme",
          colorScheme,
        );
        if (viewport.width < 800) {
          await expect(page.locator(".ui-scrollbar")).toHaveCSS("opacity", "1");
          await expect(page.locator(".ui-scrollbar")).toHaveCSS("opacity", "0");
        }
        await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
      });
    });
  }
}
