import { expect, test as base, type Page } from "@playwright/test";

export { expect };

export const test = base.extend({
  page: async ({ page, context, baseURL }, use) => {
    const failures: string[] = [];
    context.on("page", (popup) =>
      failures.push(`意外打开页面：${popup.url()}`),
    );
    context.on("dialog", async (dialog) => {
      failures.push(`意外弹窗：${dialog.message()}`);
      await dialog.dismiss();
    });
    await context.route(
      (url) => /^https?:$/.test(url.protocol) && url.origin !== baseURL,
      (route) => {
        failures.push(`外部请求：${route.request().url()}`);
        return route.abort();
      },
    );
    page.on("pageerror", (error) =>
      failures.push(error.stack || `${error.name}: ${error.message}`),
    );
    page.on("console", (message) => {
      if (["error", "assert", "warning"].includes(message.type())) {
        failures.push(`${message.type()}: ${message.text()}`);
      }
    });
    page.on("requestfailed", (request) =>
      failures.push(`${request.failure()?.errorText}: ${request.url()}`),
    );
    page.on("response", (response) => {
      if (response.status() >= 400)
        failures.push(`${response.status()}: ${response.url()}`);
    });
    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (event) => {
        console.error(`CSP: ${event.violatedDirective} ${event.blockedURI}`);
      });
    });
    await use(page);
    expect(failures).toEqual([]);
    expect(await context.cookies()).toEqual([]);
  },
});

export async function openHome(page: Page, path = "/") {
  await page.goto(path);
  await expect(page.locator(".home[data-ready]")).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}
