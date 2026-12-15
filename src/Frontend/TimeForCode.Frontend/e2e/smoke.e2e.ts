import { expect, test } from '@playwright/test'
import { axeViolations } from './accessibility.ts'

test('the app opens with its header, main content and footer', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('banner').getByRole('link', { name: 'TimeForCode' })).toBeVisible()
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('contentinfo')).toBeVisible()
})

test('the app shell meets WCAG 2.2 AA, colour contrast included', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()

  expect(await axeViolations(page)).toEqual([])
})

for (const width of [320, 1280]) {
  test(`at ${width} px wide, the sticky header never covers the element that has the focus`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await expect(page.getByRole('banner')).toBeVisible()

    const { header, scrollPadding } = await page.evaluate(() => ({
      header: document.querySelector('header')!.getBoundingClientRect().height,
      scrollPadding: Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
    }))

    // Browsers keep a focused element below the scroll padding, so the padding must cover the header.
    expect(scrollPadding).toBeGreaterThanOrEqual(header)
  })
}
