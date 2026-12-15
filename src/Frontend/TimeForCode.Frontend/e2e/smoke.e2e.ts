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
