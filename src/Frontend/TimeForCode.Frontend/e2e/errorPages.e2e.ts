import { expect, test } from '@playwright/test'
import { axeViolations } from './accessibility.ts'

for (const width of [320, 1280]) {
  test(`at ${width} px wide, an unknown address shows the not-found page, which meets WCAG 2.2 AA and leads home`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/no-such-page')

    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('main').getByRole('link', { name: 'Browse projects' })).toBeInViewport({ ratio: 1 })
    await expect(page.locator('main img')).not.toHaveJSProperty('naturalWidth', 0)
    expect(await axeViolations(page)).toEqual([])

    await page.getByRole('link', { name: 'Go to the home page' }).click()

    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Donate developer time to open source' })).toBeVisible()
  })
}

test('the not-found page shows large text when its picture cannot be loaded', async ({ page }) => {
  await page.route('**/not-found-*.webp', (route) => route.abort())
  await page.goto('/no-such-page')

  await expect(page.getByText('404', { exact: true })).toBeVisible()
  expect(await axeViolations(page)).toEqual([])
})

test('a page whose file cannot be loaded shows the error page, and a reload recovers it', async ({ page }) => {
  // What an open tab runs into when a release has replaced the files of the pages it did not visit yet.
  await page.route('**/projectsRoute.lazy-*.js', (route) => route.abort())
  await page.goto('/projects')
  await expect(page.getByRole('heading', { level: 1, name: 'Something went wrong' })).toBeVisible()
  await expect(page.locator('main img')).not.toHaveJSProperty('naturalWidth', 0)
  expect(await axeViolations(page)).toEqual([])

  await page.unroute('**/projectsRoute.lazy-*.js')
  await page.getByRole('button', { name: 'Reload the page' }).click()

  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible()
})
