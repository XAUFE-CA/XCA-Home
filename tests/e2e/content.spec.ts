import { expect, openHome, test } from "../home";

const routes = { "zh-CN": "/", en: "/en/" };
const origin = "https://xcac.net";

for (const [lang, path] of Object.entries(routes)) {
  test(`${lang} 首屏预加载的中英文字体各请求一次`, async ({ page }) => {
    const fonts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "font") fonts.push(request.url());
    });
    await openHome(page, path);
    const preloads = await page
      .locator('link[rel="preload"][as="font"][crossorigin]')
      .evaluateAll((links: HTMLLinkElement[]) =>
        links.map((link) => link.href),
      );
    expect(preloads.sort()).toEqual([
      expect.stringMatching(/\/inter-latin-wght-normal\.[\w-]+\.woff2$/),
      expect.stringMatching(/\/brand\/noto-xca\.woff2$/),
    ]);
    expect(fonts.sort()).toEqual(preloads);
  });
}

for (const javaScriptEnabled of [false, true]) {
  test.describe(javaScriptEnabled ? "水合后" : "无脚本静态页", () => {
    test.use({ javaScriptEnabled });

    for (const [lang, path] of Object.entries(routes)) {
      test(`${lang} 元数据与入口语义`, async ({ page }) => {
        const response = await page.goto(path);
        expect(response?.status()).toBe(200);
        expect(response?.headers()["content-security-policy"]).toMatch(
          /(?:^|;)\s*script-src\s+'self'\s*(?:;|$)/,
        );
        if (javaScriptEnabled)
          await expect(page.locator(".home[data-ready]")).toBeVisible();
        else {
          await expect(
            page.locator('link[rel="stylesheet"]:not([disabled])'),
          ).toHaveCount(0);
          await expect(page.locator(".home")).toHaveCSS("display", "grid");
        }

        await expect(page).toHaveURL(path);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        const title =
          lang === "zh-CN"
            ? /XCA 计算机学社.*官方主页/
            : /XCA.*Official Home.*XAUFE Computer Association/;
        await expect(page).toHaveTitle(title);
        const localized =
          lang === "zh-CN"
            ? /[\u3400-\u9FFF]/
            : /^(?!.*[\u3400-\u9FFF]).*[a-z]/i;
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          "content",
          localized,
        );
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          origin + path,
        );
        for (const [locale, target] of Object.entries({
          ...routes,
          "x-default": "/",
        })) {
          await expect(
            page.locator(`link[rel="alternate"][hreflang="${locale}"]`),
          ).toHaveAttribute("href", origin + target);
        }
        const og = (key: string) => page.locator(`meta[property="og:${key}"]`);
        await expect(og("title")).toHaveAttribute("content", title);
        await expect(og("description")).toHaveAttribute(
          "content",
          /XCA Portal.*XCA OJ/,
        );
        await expect(og("description")).toHaveAttribute("content", localized);
        await expect(og("url")).toHaveAttribute("content", origin + path);
        await expect(og("image")).toHaveAttribute(
          "content",
          /^https:\/\/xcac\.net\/\S+/,
        );

        const other = lang === "zh-CN" ? "en" : "zh-CN";
        await expect(page.locator("header a[hreflang]")).toHaveAttribute(
          "hreflang",
          other,
        );
        await expect(page.locator("header a[hreflang]")).toHaveAttribute(
          "href",
          routes[other],
        );
        const github = page
          .locator("header")
          .getByRole("link", { name: /GitHub/i });
        await expect(github).toHaveAttribute(
          "href",
          "https://github.com/XAUFE-CA/XCA-Home",
        );
        const credit = page.locator("footer small");
        expect((await credit.textContent())?.trim()).toMatch(
          /^© 2026(?: - \d{4})? XAUFE-CA \| Shenshijun$/,
        );
        await expect(
          credit.getByRole("link", { name: "XAUFE-CA" }),
        ).toHaveAttribute("href", "https://github.com/XAUFE-CA");
        await expect(
          credit.getByRole("link", { name: "Shenshijun" }),
        ).toHaveAttribute("href", "https://shenshijun.space");
        const registration = page
          .getByRole("contentinfo")
          .getByRole("link", { name: "陕ICP备2026036816号-1", exact: true });
        await expect(registration).toHaveAttribute(
          "href",
          "https://beian.miit.gov.cn/",
        );
        await expect(registration).toHaveAttribute("lang", "zh-CN");
        const zh = lang === "zh-CN";
        const portal = page.getByRole("region", { name: "XCA Portal" });
        const domain = portal.getByRole("link", {
          name: "portal.xcac.net",
          exact: true,
        });
        await expect(domain).toHaveAttribute("href", "https://portal.xcac.net");
        await expect(portal).toHaveAccessibleDescription(
          zh
            ? /^学社门户 社区 · 成员 · 活动 /
            : /^Club portal Community · Members · Events /,
        );
        if (javaScriptEnabled) {
          const enter = portal.getByRole("button", {
            name: zh ? "点击进入" : "Enter",
            exact: true,
          });
          await expect(enter).toBeEnabled();
          await expect(enter).not.toHaveAttribute("href");
          await expect(enter).toHaveAccessibleDescription("XCA Portal");
        }
        const oj = page.getByRole("region", { name: "XCA OJ" });
        await expect(oj).toHaveAccessibleDescription(
          zh
            ? "在线评测系统 算法 · 评测 · 竞赛 开发中 oj.xcac.net"
            : "Online judge Algorithms · Judging · Contests In development oj.xcac.net",
        );
        await expect(oj.locator("a")).toHaveCount(0);
        await expect(
          oj.getByRole("button", { name: zh ? "开发中" : "In development" }),
        ).toBeDisabled();
        await expect(
          oj.getByText("oj.xcac.net", { exact: true }),
        ).toBeVisible();
        if (zh)
          await expect(page.locator("footer")).toContainText(
            "真诚、包容、和谐、热爱",
          );
      });

      test(`${lang} 装饰、控件与产品标题不可选中，正文仍可选中`, async ({
        page,
        browserName,
      }) => {
        await page.goto(path);
        const unselectable = [
          ".scene",
          ".scene svg text",
          ".masthead nav",
          ".masthead .ui-divider",
          ".brand img",
          ".copy h2",
          "[data-product='portal'] .ui-button",
          "[data-product='oj'] .ui-button",
          "[data-product='portal'] .domain svg",
          ".colophon .motion",
        ];
        for (const selector of unselectable)
          await expect(page.locator(selector).first()).toHaveCSS(
            "user-select",
            "none",
          );
        if (javaScriptEnabled) {
          await expect(page.locator(".home[data-ready]")).toBeVisible();
          if (browserName !== "firefox")
            await expect(page.locator(".ui-scrollbar")).toHaveCSS(
              "user-select",
              "none",
            );
        }
        const selectable = [
          ".brand span",
          ".summary strong",
          ".summary .topics",
          ".domain",
          ".colophon p",
          ".colophon small",
        ];
        for (const selector of selectable)
          await expect(page.locator(selector).first()).not.toHaveCSS(
            "user-select",
            "none",
          );
      });
    }
  });
}

test("标签页图标跟随系统，页内标识服从手动主题", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openHome(page);
  const icon = page.locator('link[rel="icon"]');
  const href = await icon.getAttribute("href");
  expect(href).toMatch(/^data:image\/svg\+xml,/);
  await page.locator("header button").click();
  await expect(page.locator("header h1 img")).toHaveCSS("filter", "invert(1)");
  await expect(icon).toHaveAttribute("href", href!);
  await page.goto(href!);
  const mark = page.locator("svg path").first();
  await expect(mark).toHaveCSS("fill", "rgb(22, 22, 22)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(mark).toHaveCSS("fill", "rgb(233, 233, 233)");
});

for (const path of ["button", "domain", "menu", "reduced", "paused"] as const) {
  test(`门户导航只在普通转场中携带明暗片段：${path}`, async ({ page }) => {
    const colorScheme = path === "button" ? "light" : "dark";
    await page.emulateMedia({
      colorScheme,
      reducedMotion: path === "reduced" ? "reduce" : "no-preference",
    });
    await openHome(page);
    const portal = page.getByRole("region", { name: "XCA Portal" });
    const requests: string[] = [];
    await page.route("https://portal.xcac.net/**", (route) => {
      requests.push(route.request().url());
      return route.fulfill({
        status: 200,
        contentType: "text/plain",
        body: "",
      });
    });
    if (path === "paused")
      await page.getByRole("button", { name: "暂停动画" }).click();
    if (path === "menu") {
      await portal.getByRole("heading").click({ button: "right" });
      await page.getByRole("menuitem", { name: "点击进入" }).click();
    } else if (path === "domain" || path === "reduced")
      await portal.getByRole("link").press("Enter");
    else await portal.getByRole("button", { name: "点击进入" }).click();
    const fragment =
      path === "reduced" || path === "paused" ? "" : `#xca-home-${colorScheme}`;
    await expect(page).toHaveURL(`https://portal.xcac.net/${fragment}`);
    expect(requests).toEqual(["https://portal.xcac.net/"]);
    await page.goBack();
    await expect(page.locator(".home[data-ready]")).toBeVisible();
    await expect(portal.getByRole("button")).toBeEnabled();
    await expect(page.locator(".portal-exit")).toBeHidden();
  });
}

test("域名链接的组合键操作仍由浏览器处理", async ({ page }) => {
  await openHome(page);
  const link = page.getByRole("link", { name: "portal.xcac.net" });
  const native = await link.evaluate((element) => {
    const results: boolean[] = [];
    for (const key of ["metaKey", "ctrlKey", "shiftKey", "altKey"]) {
      window.addEventListener(
        "click",
        (event) => {
          results.push(!event.defaultPrevented);
          event.preventDefault();
        },
        { once: true },
      );
      element.dispatchEvent(
        new MouseEvent("click", {
          [key]: true,
          bubbles: true,
          cancelable: true,
        }),
      );
    }
    return results;
  });
  expect(native).toEqual([true, true, true, true]);
  await expect(page.locator(".portal-exit")).toBeHidden();
});

test.describe("窄屏产品图形", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("轻触两款产品的装饰图形均不导航", async ({ page }) => {
    await openHome(page);
    for (const product of ["oj", "portal"]) {
      const box = await page
        .locator(`[data-product="${product}"] .scene`)
        .boundingBox();
      if (!box) throw new Error(`找不到 ${product} 图形`);
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page).toHaveURL("/");
    }
  });
});

test("右键菜单区分产品，切换主题和语言，保留链接和选区的原生操作", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openHome(page);
  const portal = page.getByRole("heading", { name: "XCA Portal" });
  const oj = page.getByRole("heading", { name: "XCA OJ" });
  const menu = page.getByRole("menu");
  await portal.click({ button: "right" });
  await expect(menu).toHaveAccessibleName("XCA Portal");
  await expect(menu).toHaveText(
    "XCA Portal 点击进入 显示 切换到深色模式 暂停动画 语言 切换到英文",
    { useInnerText: true },
  );
  await expect(menu.getByRole("separator")).toHaveCount(2);
  await expect(menu).toHaveCSS("opacity", "1");
  await expect(menu.getByRole("menuitem", { name: "点击进入" })).toBeEnabled();
  await menu.getByRole("menuitem", { name: "切换到深色模式" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(menu).toBeHidden();
  await oj.click({ button: "right" });
  await expect(menu).toHaveCSS("opacity", "1");
  await expect(menu.getByRole("menuitem", { name: "开发中" })).toBeDisabled();
  await menu.getByRole("menuitem", { name: "切换到英文", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(menu).toBeHidden();
  await page.mouse.click(1432, 890, { button: "right" });
  await expect(menu).toHaveAccessibleName("XAUFE Computer Association");
  await expect(menu.getByRole("separator")).toHaveCount(1);
  await expect(menu.getByText("Display", { exact: true })).toBeVisible();
  await expect(menu.getByText("Language", { exact: true })).toBeVisible();
  await expect(menu).toHaveCSS("opacity", "1");
  await expect(menu).toBeInViewport({ ratio: 0.99 });
  await expect(
    menu.getByRole("menuitem", { name: "Switch to light mode" }),
  ).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Enter" })).toHaveCount(0);
  await menu
    .getByRole("menuitem", {
      name: "Switch to Simplified Chinese",
      exact: true,
    })
    .click();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await expect(menu).toBeHidden();
  await page.mouse.click(1432, 890, { button: "right" });
  await expect(menu).toHaveAccessibleName("XCA 计算机学社");
  await expect(menu).toHaveCSS("opacity", "1");
  await expect(menu).toBeInViewport({ ratio: 0.99 });
  await page.mouse.click(40, 40);
  await expect(menu).toBeHidden();
  const native = (target: typeof portal) =>
    target.evaluate((el) =>
      el.dispatchEvent(
        new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
      ),
    );
  expect(
    await native(page.getByRole("link", { name: "portal.xcac.net" })),
  ).toBe(true);
  const summary = page.locator('[data-product="portal"] .summary strong');
  await summary.selectText();
  expect(await native(summary)).toBe(true);
  await expect(menu).toBeHidden();
});

test("键盘上下文菜单支持方向键、暂停和退出后归还焦点", async ({ page }) => {
  await openHome(page);
  const button = page.getByRole("button", { name: "点击进入" });
  const menu = page.getByRole("menu");
  await button.press("Shift+F10");
  await expect(menu.getByRole("menuitem", { name: "点击进入" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(
    menu.getByRole("menuitem", { name: /^切换到[深浅]色模式$/ }),
  ).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("footer button")).toHaveAccessibleName("继续动画");
  await expect(button).toBeFocused();
  await button.press("Shift+F10");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
});

test("爬虫可发现包含两种语言的站点地图", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toMatch(
    /^Sitemap:\s*https:\/\/xcac\.net\/sitemap\.xml\s*$/im,
  );
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  for (const path of Object.values(routes))
    expect(xml).toContain(`<loc>${origin}${path}</loc>`);
});

test("切换语言和历史回退同步文案与元信息，保留主题和暂停状态", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await openHome(page);
  await page.getByRole("button", { name: "暂停动画" }).click();
  for (const [lang, path] of [
    ["en", "/en/"],
    ["zh-CN", "/"],
  ] as const) {
    await Promise.all([
      page.waitForURL(path, { waitUntil: "load" }),
      page.locator("header a[hreflang]").click(),
    ]);
    await expect(page).toHaveURL(path);
    await expect(page.locator(".home[data-ready]")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator('[data-product="oj"]')).toContainText(
      lang === "en" ? "In development" : "开发中",
    );
    await expect(page.locator("footer button")).toHaveAccessibleName(
      lang === "en" ? "Resume animation" : "继续动画",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      origin + path,
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      "content",
      lang === "en" ? "en_US" : "zh_CN",
    );
    await expect(page).toHaveTitle(
      lang === "en" ? /Official Home/ : /官方主页/,
    );
  }
  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("h1")).toHaveText("XAUFE Computer Association");
  await page.goForward();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await expect(page.locator("h1")).toHaveText("XCA 计算机学社");
  await expect(page.locator("footer button")).toHaveAccessibleName("继续动画");
});

test("手动主题优先于系统偏好，刷新后仍可切回浅色", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openHome(page);
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "切换到深色模式" }).click();
  await expect(root).toHaveAttribute("data-theme", "dark");

  // Capture the first rendered frame, not the settled result after hydration.
  await page.addInitScript(() => {
    const { promise, resolve } = Promise.withResolvers<{
      visible: boolean;
      scheme: string;
    }>();
    function sample() {
      if (!document.querySelector("footer"))
        return requestAnimationFrame(sample);
      const visible = [
        "header",
        ".scene",
        "h2",
        ".summary",
        ".destination",
        "footer",
      ].every(
        (selector) =>
          getComputedStyle(document.querySelector(selector)!).opacity === "1",
      );
      resolve({
        visible,
        scheme: getComputedStyle(document.documentElement).colorScheme,
      });
    }
    Object.assign(window, { firstFrame: promise });
    requestAnimationFrame(sample);
  });
  await page.reload();
  expect(await page.evaluate(() => Reflect.get(window, "firstFrame"))).toEqual({
    visible: true,
    scheme: "dark",
  });
  await expect(page.locator(".home[data-ready]")).toBeVisible();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "切换到浅色模式" }).click();
  await expect(root).toHaveAttribute("data-theme", "light");
});
