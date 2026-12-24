import { expect, type Locator, test } from '@playwright/test'
import { axeViolations } from './accessibility.ts'

/** Twelve projects, so a row holds more cards than fit, whatever the stack contains. */
/** Brings a row to the middle of the window, so a check of what it scrolls sideways sees the whole height of its cards. */
const showRow = (row: Locator) => row.evaluate((element) => element.scrollIntoView({ block: 'center' }))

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
    await expect(page.getByRole('list', { name: 'How it works' })).toBeVisible()
    expect(await axeViolations(page)).toEqual([])
  })

  test(`at ${width} px wide, a new user dismisses the welcome message with the keyboard`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.route('**/bff/session', (route) =>
      route.fulfill({ json: { isSignedIn: true, isNewUser: true, isAdmin: false, userId: 'u1', login: 'octocat-developer', avatarUrl: null } }),
    )
    await page.goto('/')
    const dismiss = page.getByRole('button', { name: 'Dismiss' })
    await expect(dismiss).toBeInViewport({ ratio: 1 })
    expect(await axeViolations(page)).toEqual([])

    await dismiss.press('Enter')

    await expect(dismiss).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
    await expect(page.getByText('Hello, octocat-developer')).toBeVisible()
  })
}

for (const { width, cutOff } of [
  { width: 320, cutOff: 1 },
  { width: 1280, cutOff: 3 },
]) {
  test(`at ${width} px wide, a visitor scrolls through a row of projects with the buttons`, async ({ page }) => {
    // Scrolls at once, so the checks see where the row ends up and not what passes by.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 800 })
    await page.route('**/api/donation/v1/Project?*', (route) =>
      route.fulfill({ json: { projects: manyProjects, totalCount: 12, pageNumber: 1, pageSize: 30 } }),
    )
    await page.goto('/')
    await showRow(page.getByRole('list', { name: 'Recently added' }))
    const cards = page.getByRole('list', { name: 'Recently added' }).getByRole('article')
    const previous = page.getByRole('button', { name: 'Previous in Recently added' })
    const next = page.getByRole('button', { name: 'Next in Recently added' })
    await expect(previous).toBeDisabled()

    await next.click()
    await expect(cards.first()).not.toBeInViewport()
    await expect(previous).toBeEnabled()
    // The card that was cut off at the edge is now the first one, not skipped.
    await expect(cards.nth(cutOff)).toBeInViewport({ ratio: 0.9 })

    await cards.last().getByRole('link').focus()
    await expect(cards.last()).toBeInViewport({ ratio: 0.9 })
    await expect(next).toBeDisabled()
    expect(await axeViolations(page)).toEqual([])
    expect(await page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth')).toBe(true)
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
    await showRow(page.getByRole('list', { name: 'Featured projects' }))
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

  test('rows can also be scrolled with the buttons', async ({ page }) => {
    await page.route('**/api/donation/v1/Project?*', (route) =>
      route.fulfill({ json: { projects: manyProjects, totalCount: 12, pageNumber: 1, pageSize: 30 } }),
    )
    await page.goto('/')

    await expect(page.getByRole('button', { name: 'Next in Featured projects' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Next in Recently added' })).toBeVisible()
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
