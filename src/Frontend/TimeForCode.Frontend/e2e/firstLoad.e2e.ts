import { expect, test } from '@playwright/test'

/** The app's own script: the source entry on the dev server, the bundle in a build. */
const appScript = /\/(src\/main\.tsx|assets\/index-[^/]*\.js)(\?.*)?$/

test('on a slow first load, the page is dark at once and shows a spinner after half a second', async ({ page }) => {
  await page.route(appScript, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2000))
    await route.continue()
  })

  await page.goto('/', { waitUntil: 'commit' })
  const loading = page.getByTestId('app-loading')

  await expect(loading).toHaveCSS('opacity', '0')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(14, 17, 23)')
  await expect(loading).toHaveCSS('opacity', '1')
  await expect(loading.getByRole('status')).toHaveText('Loading the page…')
  await expect(page.locator('main h1')).toBeVisible()
  await expect(loading).toHaveCount(0)
})
