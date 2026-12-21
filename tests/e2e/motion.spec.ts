import type { Page } from '@playwright/test'
import { expect, openHome, test } from '../home'

// 在浏览器内比较两个画布的实际像素，不依赖动画状态标记或整页截图。
async function changedScenes(page: Page) {
  return page.evaluate(async () => {
    const canvases = Array.from(document.querySelectorAll<HTMLCanvasElement>('main .scene[aria-hidden="true"] canvas'))
    const before = canvases.map(canvas => canvas.toDataURL())
    const start = performance.now()
    const { promise, resolve } = Promise.withResolvers<number>()
    function frame(now: number) {
      if (now - start >= 350) resolve(now)
      else requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
    await promise
    return canvases.map((canvas, i) => canvas.toDataURL() !== before[i])
  })
}

test('暂停与继续同时作用于前景图形和背景画布', async ({ page }) => {
  await openHome(page)
  const movingArt = () => page.locator('.sculpture svg').evaluateAll(graphics =>
    graphics.map(svg => svg.getAnimations({ subtree: true }).some(a => a.playState === 'running')),
  )
  await expect.poll(movingArt).toEqual([true, true])
  await expect.poll(() => changedScenes(page)).toEqual([true, true])
  const motion = page.locator('footer button')
  await motion.click()
  await expect.poll(movingArt).toEqual([false, false])
  expect(await changedScenes(page)).toEqual([false, false])
  await motion.click()
  await expect.poll(movingArt).toEqual([true, true])
  await expect.poll(() => changedScenes(page)).toEqual([true, true])
})

test('切换语言时按钮宽度和产品说明位置经过中间帧', async ({ page }) => {
  await openHome(page)
  const portal = page.locator('[data-product="portal"]')
  const samples = await portal.evaluateHandle((region) => {
    const button = region.querySelector('button')!
    const label = region.querySelector('strong')!
    const widths: number[] = []
    const positions: number[] = []
    function record() {
      widths.push(button.getBoundingClientRect().width)
      positions.push(label.getBoundingClientRect().left)
    }
    record()
    const observer = new ResizeObserver(record)
    observer.observe(button)
    observer.observe(label)
    return { widths, positions, observer, record }
  })
  await page.getByRole('link', { name: 'English' }).click()
  await expect(portal.getByRole('button', { name: 'Enter' })).toBeVisible()
  await expect.poll(() => portal.evaluate(el =>
    el.querySelector('button')!.getAnimations().some(a => a.playState === 'running'),
  )).toBe(false)
  const tracks = await samples.evaluate(({ widths, positions, observer, record }) => {
    observer.disconnect()
    record()
    return [widths, positions]
  })
  await samples.dispose()
  for (const track of tracks) {
    const first = track[0]!
    const last = track.at(-1)!
    expect(track.some(value => value > Math.min(first, last) + .1 && value < Math.max(first, last) - .1)).toBe(true)
  }
})

test('减少动态效果时场景静止，悬停、切换主题与语言不播放过渡', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await openHome(page)
  await expect(page.locator('footer button')).toBeHidden()
  expect(await changedScenes(page)).toEqual([false, false])
  await page.locator('[data-product="portal"]').hover()
  expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.locator('header button').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0)
  await page.getByRole('link', { name: 'English' }).press('Enter')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('link', { name: '简体中文' })).toBeFocused()
  expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0)
  expect(await changedScenes(page)).toEqual([false, false])
})
