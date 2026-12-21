import type { Page } from "@playwright/test";
import { expect, openHome, test } from "../home";

// 在浏览器内比较两个画布的实际像素，不依赖动画状态标记或整页截图。
async function changedScenes(page: Page) {
  return page.evaluate(async () => {
    const canvases = Array.from(
      document.querySelectorAll<HTMLCanvasElement>(
        'main .scene[aria-hidden="true"] canvas',
      ),
    );
    const before = canvases.map((canvas) => canvas.toDataURL());
    const start = performance.now();
    const { promise, resolve } = Promise.withResolvers<number>();
    function frame(now: number) {
      if (now - start >= 350) resolve(now);
      else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    await promise;
    return canvases.map((canvas, i) => canvas.toDataURL() !== before[i]);
  });
}

test("从实际点击处扩圆，覆盖四角后按 Escape 可返回主页", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await openHome(page);
  const button = page.getByRole("button", { name: "点击进入" });
  const layer = page.locator(".portal-exit");
  const portal = page.getByRole("region", { name: "XCA Portal" });
  await portal.hover();
  await expect
    .poll(() =>
      portal.evaluate(
        (el) => el.getBoundingClientRect().width / window.innerWidth,
      ),
    )
    .toBeCloseTo(0.6, 3);
  // Sample the real clip without racing navigation on a slow runner.
  await button.evaluate((el) => {
    el.addEventListener(
      "click",
      () => {
        requestAnimationFrame(() =>
          document.querySelector(".portal-exit")?.getAnimations()[0]?.pause(),
        );
      },
      { once: true },
    );
  });
  const point = await button.evaluate((el) => {
    const box = el.getBoundingClientRect();
    return { x: Math.floor(box.left + 12), y: Math.floor(box.top + 17) };
  });
  await page.mouse.click(point.x, point.y);
  await expect(layer).toBeVisible();
  await expect(layer).toHaveCSS("background-color", "rgb(5, 11, 20)");
  // WebKit can expose the layer before the first frame retimes and pauses the iris.
  await expect
    .poll(() => layer.evaluate((el) => el.getAnimations()[0]?.playState))
    .toBe("paused");
  const { start, early, middle, end } = await layer.evaluate((el) => {
    const animation = el.getAnimations()[0]!;
    const duration = Number(animation.effect!.getComputedTiming().duration);
    const bounds = el.getBoundingClientRect();
    function sample(time: number) {
      animation.currentTime = time;
      const values = getComputedStyle(el)
        .clipPath.match(/[\d.]+(?=px)/g)!
        .map(Number);
      return {
        radius: values[0]!,
        x: Math.round(bounds.left + values[1]!),
        y: Math.round(bounds.top + values[2]!),
      };
    }
    return {
      start: sample(24),
      early: sample(duration / 5),
      middle: sample(duration / 2),
      end: sample(duration - 0.01),
    };
  });
  expect(start.radius).toBeGreaterThan(0);
  expect(start.radius).toBeLessThan(end.radius * 0.02);
  expect(early.radius).toBeGreaterThan(start.radius);
  expect(early.radius).toBeLessThan(end.radius * 0.15);
  expect(middle.radius).toBeGreaterThan(end.radius * 0.35);
  expect(middle.radius).toBeLessThan(end.radius * 0.65);
  for (const circle of [start, early, middle, end])
    expect(circle).toMatchObject(point);
  const viewport = page.viewportSize()!;
  const { x, y } = point;
  expect(end.radius).toBeGreaterThanOrEqual(
    Math.hypot(
      Math.max(x, viewport.width - x),
      Math.max(y, viewport.height - y),
    ) - 1,
  );
  await page.keyboard.press("Escape");
  await expect(layer).toBeHidden();
  await expect(page).toHaveURL("/");
  await expect(button).toBeEnabled();
});

test("暂停与继续同时作用于前景图形和背景画布", async ({ page }) => {
  await openHome(page);
  const movingArt = () =>
    page
      .locator(".sculpture svg")
      .evaluateAll((graphics) =>
        graphics.map((svg) =>
          svg
            .getAnimations({ subtree: true })
            .some((a) => a.playState === "running"),
        ),
      );
  await expect.poll(movingArt).toEqual([true, true]);
  await expect.poll(() => changedScenes(page)).toEqual([true, true]);
  const motion = page.locator("footer button");
  await motion.click();
  await expect.poll(movingArt).toEqual([false, false]);
  expect(await changedScenes(page)).toEqual([false, false]);
  await motion.click();
  await expect.poll(movingArt).toEqual([true, true]);
  await expect.poll(() => changedScenes(page)).toEqual([true, true]);
});

test("切换语言时按钮宽度和产品说明位置经过中间帧", async ({ page }) => {
  await openHome(page);
  const portal = page.locator('[data-product="portal"]');
  const measure = () =>
    portal.evaluate((region) => ({
      button: region.querySelector("button")!.getBoundingClientRect().width,
      label: region.querySelector("strong")!.getBoundingClientRect().left,
    }));
  const initial = await measure();
  // Hold generated motion on the timeline so sampling does not depend on frame pacing.
  await page.evaluate(() => {
    const animations: Animation[] = [];
    Object.assign(window, { __layoutAnimations: animations });
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (
      this: Element,
      keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
      options?: number | KeyframeAnimationOptions,
    ) {
      const animation = animate.call(this, keyframes, options);
      animation.pause();
      animations.push(animation);
      return animation;
    };
  });
  await page.getByRole("link", { name: "English" }).click();
  await expect(portal.getByRole("button", { name: "Enter" })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const animations = (
          window as unknown as { __layoutAnimations: Animation[] }
        ).__layoutAnimations;
        const button = document.querySelector('[data-product="portal"] button');
        const label = document.querySelector('[data-product="portal"] strong');
        return (
          animations.some(
            (animation) =>
              (animation.effect as KeyframeEffect | null)?.target === button,
          ) &&
          animations.some(
            (animation) =>
              (animation.effect as KeyframeEffect | null)?.target === label,
          )
        );
      }),
    )
    .toBe(true);
  const sample = (fraction: number) =>
    portal.evaluate((region, fraction) => {
      const animations = (
        window as unknown as { __layoutAnimations: Animation[] }
      ).__layoutAnimations;
      for (const animation of animations) {
        const duration = Number(animation.effect?.getComputedTiming().duration);
        animation.currentTime = duration * fraction;
      }
      return {
        button: region.querySelector("button")!.getBoundingClientRect().width,
        label: region.querySelector("strong")!.getBoundingClientRect().left,
      };
    }, fraction);
  const start = await sample(0);
  const middle = await sample(0.5);
  const end = await sample(1);
  expect(start).toEqual(initial);
  for (const key of ["button", "label"] as const) {
    const from = start[key];
    const to = end[key];
    expect(Math.abs(to - from)).toBeGreaterThan(0.1);
    expect(middle[key]).toBeGreaterThan(Math.min(from, to) + 0.1);
    expect(middle[key]).toBeLessThan(Math.max(from, to) - 0.1);
  }
  await page.evaluate(() => {
    const animations = (
      window as unknown as { __layoutAnimations: Animation[] }
    ).__layoutAnimations;
    for (const animation of animations) animation.finish();
  });
});

test("减少动态效果时场景静止，悬停、切换主题与语言不播放过渡", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await openHome(page);
  await expect(page.locator("footer button")).toBeHidden();
  expect(await changedScenes(page)).toEqual([false, false]);
  await page.locator('[data-product="portal"]').hover();
  expect(
    await page.evaluate(
      () =>
        document.getAnimations().filter((a) => a.playState === "running")
          .length,
    ),
  ).toBe(0);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.locator("header button").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(
    await page.evaluate(
      () =>
        document.getAnimations().filter((a) => a.playState === "running")
          .length,
    ),
  ).toBe(0);
  await page.getByRole("link", { name: "English" }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("link", { name: "简体中文" })).toBeFocused();
  expect(
    await page.evaluate(
      () =>
        document.getAnimations().filter((a) => a.playState === "running")
          .length,
    ),
  ).toBe(0);
  expect(await changedScenes(page)).toEqual([false, false]);
});
