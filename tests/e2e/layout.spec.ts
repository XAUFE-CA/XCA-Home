import type { Page } from "@playwright/test";
import { expect, openHome, test } from "../home";

async function expectLayout(page: Page, portalShare: 40 | 50 | 60 | "stacked") {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const targets = Array.from(
          document.querySelectorAll(
            "header h1, header a, header button, main [data-product], footer small, footer p, footer .registration, footer button",
          ),
        );
        const bounds = targets.map((target) => target.getBoundingClientRect());
        const errors: string[] = [];
        const width = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > width)
          errors.push("横向溢出");
        for (const [index, rect] of bounds.entries()) {
          if (
            !rect.width ||
            !rect.height ||
            rect.left < -1 ||
            rect.right > width + 1
          )
            errors.push(`控件 ${index} 超出视口或不可见`);
          for (const [other, box] of bounds.entries()) {
            if (other >= index) break;
            if (
              Math.min(rect.right, box.right) - Math.max(rect.left, box.left) >
                1 &&
              Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top) >
                1
            ) {
              errors.push(`控件 ${other} 与 ${index} 重叠`);
            }
          }
        }
        for (const row of document.querySelectorAll("main .destination")) {
          const [button, domain] = Array.from(row.children, (el) =>
            el.getBoundingClientRect(),
          );
          if (
            !domain ||
            !button ||
            button.bottom >= domain.top ||
            Math.min(domain.left, button.left) < 0 ||
            Math.max(domain.right, button.right) > width
          ) {
            errors.push("产品域名与按钮重叠或越界");
          }
        }
        const [portal, oj] = Array.from(
          document.querySelectorAll("main [data-product]"),
          (el) => el.getBoundingClientRect(),
        );
        if (!portal || !oj) throw new Error("缺少产品区域");
        const share =
          portal.bottom <= oj.top + 1
            ? "stacked"
            : Math.round((100 * portal.width) / (portal.width + oj.width));
        if (share !== "stacked" && portal.right > oj.left + 1)
          errors.push("产品顺序错误");
        if (
          document
            .getAnimations()
            .some(
              (a) => a instanceof CSSTransition && a.playState === "running",
            )
        )
          errors.push("过渡未结束");
        return { share, regions: bounds.length, errors };
      }),
    )
    .toEqual({ share: portalShare, regions: 10, errors: [] });
}

for (const path of ["/", "/en/"]) {
  test(`${path} 桌面短窗口和宽屏完整同屏，极矮窗口允许滚动`, async ({
    page,
  }) => {
    await openHome(page, path);
    for (const [width, height] of [
      [820, 520],
      [1024, 576],
      [1280, 600],
      [1366, 655],
      [1536, 730],
      [1920, 900],
      [2560, 1080],
    ] as const) {
      await test.step(`${width}×${height}`, async () => {
        await page.setViewportSize({ width, height });
        await expectLayout(page, 50);
        const layout = await page.evaluate(() => {
          const titles = Array.from(
            document.querySelectorAll("main h2"),
            (el) => {
              const style = getComputedStyle(el);
              return {
                size: style.fontSize,
                lines: Math.round(
                  el.clientHeight / Number.parseFloat(style.lineHeight),
                ),
              };
            },
          );
          // 装饰图形允许横向越过产品边界，不允许纵向裁切或拉伸。
          const scenes = Array.from(
            document.querySelectorAll("main .scene"),
            (el) => {
              const box = el.getBoundingClientRect();
              return (
                box.top >= 0 &&
                box.bottom <= innerHeight &&
                Math.abs(box.width / box.height - 800 / 420) < 0.01
              );
            },
          );
          return {
            height: document.documentElement.scrollHeight,
            titles,
            scenes,
          };
        });
        expect(layout.height).toBe(height);
        expect(layout.scenes).toEqual([true, true]);
        expect(layout.titles).toHaveLength(2);
        expect(layout.titles[0]).toEqual(layout.titles[1]);
        expect(layout.titles[0]!.lines).toBe(1);
        await expect(page.locator("footer")).toBeInViewport({ ratio: 0.99 });
      });
    }
    await page.setViewportSize({ width: 1024, height: 360 });
    await expect(page.locator("header")).toBeInViewport();
    await page.keyboard.press("End");
    await expect(page.locator("footer")).toBeInViewport({ ratio: 0.99 });
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  });
}

test("Tab 顺序、焦点扩张与开发中入口的键盘和点击行为", async ({ page }) => {
  await openHome(page);
  for (const selector of [
    'header a[href*="github.com"]',
    "header a[hreflang]",
    "header button",
    '[data-product="portal"] button',
    '[data-product="portal"] a',
    '[data-product="oj"]',
    'footer a[href*="github.com"]',
    'footer a[href*="shenshijun.space"]',
    'footer a[href*="beian.miit.gov.cn"]',
    "footer button",
  ]) {
    await page.keyboard.press("Tab");
    const target = page.locator(selector);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    await expect(page.locator(`${selector}:focus-visible`)).toHaveCount(1);
    if (await target.evaluate((el) => el.matches("a.domain, footer a")))
      await expect(target).toHaveCSS("opacity", "1", { pseudo: "after" });
    if (selector.includes("portal")) await expectLayout(page, 60);
    if (selector.includes("oj")) {
      await expectLayout(page, 40);
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL("/");
    }
  }
  await expectLayout(page, 50);
  for (const selector of [".domain", "button"]) {
    const target = page.locator(`[data-product="oj"] ${selector}`);
    await target.hover();
    if (selector === "button") {
      await expectLayout(page, 40);
      await target.hover();
      expect(
        await target.evaluate((button) => {
          const { left, top, width, height } = button.getBoundingClientRect();
          const hit = document.elementFromPoint(
            left + width / 2,
            top + height / 2,
          )!;
          return getComputedStyle(hit).cursor;
        }),
      ).toBe("not-allowed");
    }
    await page.mouse.down();
    await page.mouse.up();
    await expect(page).toHaveURL("/");
  }
});

test("域名与页脚文字链接悬停时显示面包屑底色，移开后复位", async ({ page }) => {
  await openHome(page);
  const portal = page.locator('[data-product="portal"]');
  await portal.hover();
  await expectLayout(page, 60);
  const plate = { pseudo: "after" } as const;
  for (const link of await page.locator("a.domain, footer a").all()) {
    await expect(link).toHaveCSS("opacity", "0", plate);
    await expect(link).not.toHaveCSS("transform", "none", plate);
    await link.hover();
    await expect(link).toHaveCSS("opacity", "1", plate);
    await expect(link).toHaveCSS("transform", "none", plate);
    await expect(link).not.toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
      plate,
    );
    await expect(link).toHaveCSS("text-decoration-line", "none");
    await page.locator("header h1").hover();
    await expect(link).toHaveCSS("opacity", "0", plate);
  }
  await expect(page.locator("span.domain")).toHaveCSS("content", "none", plate);
});

test("桌面悬停与快速反向切换后稳定在最后一个目标，离开后复位", async ({
  page,
}) => {
  await openHome(page);
  await expectLayout(page, 50);
  const portal = page.locator('[data-product="portal"]');
  await portal.hover();
  await expectLayout(page, 60);
  await portal.getByRole("heading").click();
  await portal.locator(".summary").click();
  await expect(page).toHaveURL("/");
  for (const x of [1080, 360, 1080, 360, 1080]) await page.mouse.move(x, 450);
  await expectLayout(page, 40);
  await page.locator("header a[hreflang]").hover();
  await expectLayout(page, 50);
});

test("窄屏文档滚动与原生回退，悬浮滚动条在空闲或无需滚动时隐去", async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 640 });
  const overlay = browserName !== "firefox";
  // Playwright 的无头 Firefox 强制隐藏所有原生滚动条，先在空白页读取浏览器策略。
  const hidesNative =
    !overlay &&
    (await page.evaluate(
      () =>
        getComputedStyle(document.documentElement).scrollbarWidth === "none",
    ));
  await openHome(page);
  const track = page.locator(".ui-scrollbar");
  await expect(page.locator("footer")).not.toBeInViewport();
  await page.keyboard.press("End");
  await expect(page.locator("footer")).toBeInViewport({ ratio: 0.95 });
  if (overlay) {
    await expect(track).toHaveCSS("position", "fixed");
    await expect(track).toHaveCSS("opacity", "1");
    await expect
      .poll(() =>
        track.locator(".ui-scrollbar__thumb").evaluate((el) => {
          const box = el.getBoundingClientRect();
          const rail = el.parentElement!.getBoundingClientRect();
          return (
            box.width > 0 &&
            box.top > rail.top &&
            Math.abs(box.bottom - rail.bottom) < 1
          );
        }),
      )
      .toBe(true);
    await expect(track).toHaveCSS("opacity", "0");
    await expect(track).toHaveCSS("pointer-events", "none");
  } else {
    await expect(track).toHaveCount(0);
    await expect(page.locator("html")).toHaveCSS(
      "scrollbar-width",
      hidesNative ? "none" : "thin",
    );
    await expect(page.locator("html")).not.toHaveCSS("scrollbar-color", "auto");
  }
  await page.keyboard.press("Home");
  await expect(page.locator("header")).toBeInViewport({ ratio: 0.95 });
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("footer")).toBeInViewport({ ratio: 0.95 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(
    900,
  );
  if (overlay) await expect(track).toHaveCSS("pointer-events", "none");
});

test.describe("触摸与旋转屏幕", () => {
  test.use({ hasTouch: true });
  for (const path of ["/", "/en/"]) {
    test(`${path} 窄屏纵排，横屏与平板不触发悬停扩张`, async ({ page }) => {
      await openHome(page, path);
      for (const [width, height] of [
        [320, 568],
        [375, 812],
        [414, 896],
        [768, 1024],
        [667, 375],
        [844, 390],
        [1024, 768],
        [1440, 900],
      ] as const) {
        await test.step(`${width}×${height}`, async () => {
          await page.setViewportSize({ width, height });
          const layout = width < 800 ? "stacked" : 50;
          await expectLayout(page, layout);
          const oj = page.locator('[data-product="oj"] button');
          await oj.scrollIntoViewIfNeeded();
          const point = await oj.evaluate((el) => {
            const box = el.getBoundingClientRect();
            return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
          });
          await page.touchscreen.tap(point.x, point.y);
          await expect(page).toHaveURL(path);
          await expectLayout(page, layout);
        });
      }
    });
  }
});
