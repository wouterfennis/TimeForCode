import { expect, test } from '@playwright/test'
import { axeViolations } from './accessibility.ts'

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
