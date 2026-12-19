import { expect, test } from '@playwright/test'
import { axeViolations } from './accessibility.ts'

/** Twelve projects, so a row holds more cards than fit, whatever the stack contains. */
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
