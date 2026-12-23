import { expect, test } from '@playwright/test'
import { axeViolations } from './accessibility.ts'

/** Twelve projects, so the page has more than it shows, whatever the stack contains. */
const manyProjects = Array.from({ length: 12 }, (_, index) => ({
  id: `p${index + 1}`,
  name: `project-${index + 1}`,
  fullName: `acme/project-${index + 1}`,
  githubUrl: `https://github.com/acme/project-${index + 1}`,
  ownerLogin: 'acme',
}))

// These tests need active projects: fill the local stack with the seeder first (docs/current/testing.md).

for (const width of [320, 1280]) {
  test(`at ${width} px wide, a visitor sees featured projects on a page that meets WCAG 2.2 AA`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')

    await expect(page.getByRole('list', { name: 'Featured projects' }).getByRole('article').first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Browse projects' })).toBeVisible()
    expect(await axeViolations(page)).toEqual([])
  })
}

for (const width of [320, 768]) {
  test(`at ${width} px wide, the spotlight follows the featured project a visitor scrolls to`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 800 })
    await page.route('**/api/donation/v1/Project?*', (route) =>
      route.fulfill({ json: { projects: manyProjects, totalCount: 12, pageNumber: 1, pageSize: 30 } }),
    )
    await page.goto('/')
    const cards = page.getByRole('list', { name: 'Featured projects' }).getByRole('article')
    const next = page.getByRole('button', { name: 'Next in Featured projects' })
    const images = page.getByTestId('spotlight').locator('[data-position]')
    await expect(images.nth(0)).toHaveAttribute('data-position', 'current')

    for (const index of [1, 2]) {
      await next.click()
      await expect(cards.nth(index)).toBeInViewport({ ratio: 0.9 })
      await expect(images.nth(index)).toHaveAttribute('data-position', 'current')
    }
    await expect(next).toBeDisabled()
  })
}

test('on a desktop, the featured projects fit next to each other and need no buttons', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')

  await expect(page.getByRole('list', { name: 'Featured projects' }).getByRole('article').first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next in Featured projects' })).toBeHidden()
})

test('on any screen, the featured projects stay on one line', async ({ page }) => {
  await page.route('**/api/donation/v1/Project?*', (route) =>
    route.fulfill({ json: { projects: manyProjects, totalCount: 12, pageNumber: 1, pageSize: 30 } }),
  )
  await page.goto('/')
  const cards = page.getByRole('list', { name: 'Featured projects' }).getByRole('article')
  await expect(cards.first()).toBeVisible()

  for (const width of [320, 600, 768, 900, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    const tops = await Promise.all((await cards.all()).map(async (card) => (await card.boundingBox())?.y))
    expect(new Set(tops).size, `lines at ${width} px`).toBe(1)
  }
})

test.describe('on a touch screen', () => {
  test.use({ viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true })

  test('the featured projects can also be scrolled with the buttons', async ({ page }) => {
    await page.route('**/api/donation/v1/Project?*', (route) =>
      route.fulfill({ json: { projects: manyProjects, totalCount: 12, pageNumber: 1, pageSize: 30 } }),
    )
    await page.goto('/')

    await expect(page.getByRole('button', { name: 'Next in Featured projects' })).toBeVisible()
  })
})

test('the spotlight also follows projects that loaded on a second try', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 800 })
  let isDown = true
  await page.route('**/api/donation/v1/Project?*', (route) =>
    isDown
      ? route.fulfill({ status: 500 })
      : route.fulfill({ json: { projects: manyProjects, totalCount: 12, pageNumber: 1, pageSize: 30 } }),
  )
  await page.goto('/')
  await expect(page.getByTestId('card-skeleton')).toHaveCount(0)

  isDown = false
  await page.getByRole('link', { name: 'Browse projects' }).click()
  await expect(page).toHaveURL(/\/projects$/)
  await page.getByRole('link', { name: 'TimeForCode' }).click()
  await page.getByRole('button', { name: 'Next in Featured projects' }).click()

  await expect(page.getByTestId('spotlight').locator('[data-position]').nth(1)).toHaveAttribute('data-position', 'current')
})
