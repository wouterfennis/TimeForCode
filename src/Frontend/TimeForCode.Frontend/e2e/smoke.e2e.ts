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

    const header = (await page.getByRole('banner').boundingBox())!.height
    const scrollPadding = Number.parseFloat(await page.locator('html').evaluate((html) => html.ownerDocument.defaultView!.getComputedStyle(html).scrollPaddingTop))

    // Browsers keep a focused element below the scroll padding, so the padding must cover the header.
    expect(scrollPadding).toBeGreaterThanOrEqual(header)
  })
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 320, height: 740 } })

  test('the header fits on one line, with the logo mark and a menu button', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible()

    expect((await page.getByRole('banner').boundingBox())!.height).toBeLessThanOrEqual(72)
    expect((await page.getByRole('link', { name: 'TimeForCode' }).boundingBox())!.width).toBeLessThanOrEqual(40)
    await expect(page.getByRole('link', { name: 'Projects', exact: true })).toBeHidden()
  })

  test('the sign-in stays in the header; the menu opens with the navigation, closes after navigating, and meets WCAG 2.2 AA', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
    await page.getByRole('button', { name: 'Menu' }).click()

    await expect(page.getByRole('link', { name: 'Projects', exact: true })).toBeVisible()
    expect(await axeViolations(page)).toEqual([])

    await page.getByRole('link', { name: 'Projects', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByRole('link', { name: 'Projects', exact: true })).toBeHidden()
  })
})

test('on a desktop, the navigation and sign-in show in the header, without a menu button', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')

  await expect(page.getByRole('link', { name: 'Projects', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden()
})

test('between phone and desktop widths, the header keeps its links next to the logo mark', async ({ page }) => {
  await page.setViewportSize({ width: 560, height: 800 })
  await page.goto('/')

  await expect(page.getByRole('link', { name: 'Projects', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden()
  expect((await page.getByRole('link', { name: 'TimeForCode' }).boundingBox())!.width).toBeLessThanOrEqual(40)
})

for (const width of [320, 1280]) {
  test(`at ${width} px wide, a signed-in user gets an account menu with their name and the sign-out`, async ({ page }) => {
    await page.route('**/bff/session', (route) =>
      route.fulfill({ json: { isSignedIn: true, isNewUser: false, isAdmin: false, userId: 'u1', login: 'octocat-developer', avatarUrl: null } }),
    )
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')

    const account = page.getByRole('button', { name: 'Account' })
    await expect(account).toBeVisible()
    expect((await page.getByRole('banner').boundingBox())!.height).toBeLessThanOrEqual(72)

    await account.click()
    await expect(page.getByText('Signed in as octocat-developer')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()
    expect(await axeViolations(page)).toEqual([])
  })
}
