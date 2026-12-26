import { expect, type Page, test } from '@playwright/test'
import { axeViolations } from './accessibility.ts'

const languages = ['C#', 'Go', 'TypeScript']

/** Thirty projects, ten per language, so the list has three pages of 12 whatever the stack contains. */
const projects = Array.from({ length: 30 }, (_, index) => ({
  id: `p${index + 1}`,
  name: `project-${index + 1}`,
  fullName: `acme/project-${index + 1}`,
  description: `Project number ${index + 1}`,
  githubUrl: `https://github.com/acme/project-${index + 1}`,
  language: languages[index % languages.length],
  ownerLogin: 'acme',
  stargazersCount: index,
  openIssuesCount: 1,
}))

/**
 * Answers the Donation API's project list from `projects`, with its paging, search text and language, after `delayMs`.
 * The issue chose this over seeding the stack (#262), so paging can be tested with enough projects.
 */
const mockProjects = async (page: Page, delayMs = 0) => {
  await page.route('**/api/donation/v1/Project?*', async (route) => {
    const query = new URL(route.request().url()).searchParams
    const pageNumber = Number(query.get('pageNumber') ?? 1)
    const pageSize = Number(query.get('pageSize') ?? 20)
    const text = query.get('searchText')?.toLowerCase()
    const language = query.get('language')
    const matches = projects.filter((p) => (!language || p.language === language) && (!text || p.fullName.includes(text)))
    await new Promise((resolve) => setTimeout(resolve, delayMs))
    await route.fulfill({ json: { projects: matches.slice((pageNumber - 1) * pageSize, pageNumber * pageSize), totalCount: matches.length, pageNumber, pageSize } })
  })
}

const cards = (page: Page) => page.getByRole('list', { name: 'Projects' }).getByRole('article')

const firstCardItem = (page: Page) => page.getByRole('list', { name: 'Projects' }).getByRole('listitem').first()

/** The transition that fades a new card in, in seconds. */
const resultsFade = (page: Page) =>
  firstCardItem(page).evaluate((item) => {
    const style = item.ownerDocument.defaultView!.getComputedStyle(item)
    return { duration: Number.parseFloat(style.transitionDuration), delay: Number.parseFloat(style.transitionDelay) }
  })

/** How bright the cards are, and whether the one band of light over all of them shows and moves. */
const loadingLook = (page: Page) =>
  page.getByRole('list', { name: 'Projects' }).evaluate((list) => {
    const view = list.ownerDocument.defaultView!
    // Each card shows its slice of one band fixed to the window, so the gaps between cards stay dark.
    const slices = [...list.children].map((card) => view.getComputedStyle(card, '::after'))
    const shimmer = view.getComputedStyle(list.closest('[data-shimmer]')!)
    return {
      cards: view.getComputedStyle(list).opacity,
      band: [...new Set(slices.map((slice) => slice.opacity))].join(),
      fixed: slices.every((slice) => slice.backgroundAttachment === 'fixed'),
      moving: shimmer.animationPlayState,
    }
  })

for (const width of [320, 1280]) {
  test(`at ${width} px wide, a visitor reaches the project list from home, on a page that meets WCAG 2.2 AA`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await mockProjects(page)
    await page.goto('/')

    await page.getByRole('link', { name: 'Browse projects' }).click()

    await expect(page).toHaveURL(/\/projects$/)
    await expect(cards(page)).toHaveCount(12)
    await expect(page.getByTestId('project-results').getByText('Showing 12 of 30 active projects.')).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: 'Showing' })).toHaveText('Showing 12 of 30 active projects.')
    await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeFocused()
    expect(await axeViolations(page)).toEqual([])
  })
}

test('a visitor browses to page 2, which a reload keeps', async ({ page }) => {
  await mockProjects(page)
  await page.goto('/projects')
  await expect(cards(page)).toHaveCount(12)

  await page.getByRole('link', { name: 'Next' }).click()

  await expect(page).toHaveURL(/\/projects\?page=2&pageSize=12$/)
  await expect(page.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
  await expect(cards(page).first()).toContainText('acme/project-13')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await page.reload()
  await expect(cards(page).first()).toContainText('acme/project-13')
})

test('after choosing another page size, Back shows the page as it was, not an empty one', async ({ page }) => {
  await mockProjects(page)
  await page.goto('/projects?page=3')
  await expect(cards(page)).toHaveCount(6)

  await page.getByLabel('Projects per page').selectOption('48')
  await expect(cards(page)).toHaveCount(30)
  await page.goBack()

  await expect(page).toHaveURL(/\/projects\?page=3&pageSize=12$/)
  await expect(cards(page)).toHaveCount(6)
})

test('from far down the list, the cards dim at once, the page scrolls up smoothly and only then the cards change', async ({ page }) => {
  await mockProjects(page)
  await page.goto('/projects?pageSize=24')
  await expect(cards(page)).toHaveCount(24)
  await page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
  // Each frame: how far down the page is, which project comes first, and whether the results are marked as loading.
  await page.evaluate(`(() => {
    window.recordedFrames = []
    const record = () => {
      window.recordedFrames.push([window.scrollY, document.querySelector('article h2')?.textContent ?? '', document.querySelector('[data-testid=project-results]')?.getAttribute('aria-busy')])
      if (window.recordedFrames.length < 120) requestAnimationFrame(record)
    }
    requestAnimationFrame(record)
  })()`)

  await page.getByRole('link', { name: 'Next' }).click()

  await expect(cards(page).first()).toContainText('acme/project-25')
  const frames = (await page.evaluate('window.recordedFrames')) as [number, string, string][]
  const changedBeforeTop = frames.filter(([scrollY, first]) => scrollY > 0 && !first.startsWith('acme/project-1 '))
  const scrollPositions = new Set(frames.map(([scrollY]) => scrollY))
  expect(changedBeforeTop).toEqual([])
  expect(scrollPositions.size).toBeGreaterThan(3)
  const firstBusy = frames.findIndex(([, , busy]) => busy === 'true')
  expect(frames[firstBusy]![0]).toBeGreaterThan(0)
  expect(frames.slice(firstBusy).filter(([scrollY, , busy]) => scrollY > 0 && busy !== 'true')).toEqual([])
})

test('while the next page loads, the cards dim a little under one moving band of light on the cards only, which fades out once it is there', async ({ page }) => {
  await mockProjects(page, 1500)
  await page.goto('/projects')
  await expect(cards(page)).toHaveCount(12)
  const results = page.getByTestId('project-results')

  await page.getByRole('link', { name: 'Next' }).click()

  await expect(results).toHaveAttribute('aria-busy', 'true')
  await expect.poll(() => loadingLook(page)).toEqual({ cards: '0.85', band: '1', fixed: true, moving: 'running' })
  await expect(results).toHaveAttribute('aria-busy', 'false')
  await expect.poll(() => loadingLook(page)).toEqual({ cards: '1', band: '0', fixed: true, moving: 'paused' })
})

/** Records each frame from now on: the first card, how bright it is (list times card), and how much shimmer lies on it. */
const recordCardFrames = (page: Page) =>
  page.evaluate(`(() => {
    window.recordedFrames = []
    const record = () => {
      const list = document.querySelector('ul[aria-label=Projects]')
      const item = list.querySelector('li')
      const view = list.ownerDocument.defaultView
      window.recordedFrames.push([item.textContent.slice(0, 16), Number(view.getComputedStyle(list).opacity) * Number(view.getComputedStyle(item).opacity), Number(view.getComputedStyle(item, '::after').opacity)])
      if (window.recordedFrames.length < 150) requestAnimationFrame(record)
    }
    requestAnimationFrame(record)
  })()`)

/** The frames from `recordCardFrames`, once all of them are there. */
const cardFrames = async (page: Page) => {
  await expect.poll(() => page.evaluate('window.recordedFrames.length')).toBe(150)
  return (await page.evaluate('window.recordedFrames')) as [string, number, number][]
}

test('on another page, the current cards fade out once the page is at the top, and then the new ones fade in', async ({ page }) => {
  await mockProjects(page, 300)
  await page.goto('/projects')
  await expect(cards(page)).toHaveCount(12)
  await recordCardFrames(page)

  await page.getByRole('link', { name: 'Next' }).click()

  await expect(cards(page).first()).toContainText('acme/project-13')
  const frames = await cardFrames(page)
  const arrived = frames.findIndex(([first]) => first.includes('project-13'))
  const before = frames.slice(0, arrived)
  expect(Math.min(...before.map(([, brightness]) => brightness))).toBeLessThan(0.05)
  expect(frames[arrived]![1]).toBeLessThan(0.3)
  expect(frames.at(-1)![1]).toBe(1)
})

test('after a filter change, the new cards rise from the dimmed level without a dip, and the shimmer fades out over them', async ({ page }) => {
  await mockProjects(page, 600)
  await page.goto('/projects')
  await expect(cards(page)).toHaveCount(12)
  await recordCardFrames(page)

  await page.getByLabel('Language').selectOption('Go')

  await expect(cards(page).first()).toContainText('acme/project-2')
  const frames = await cardFrames(page)
  const arrived = frames.findIndex(([first]) => first.includes('project-2'))
  expect(arrived).toBeGreaterThan(0)
  expect(Math.min(...frames.map(([, brightness]) => brightness))).toBeGreaterThanOrEqual(0.84)
  expect(frames[arrived]![2]).toBeGreaterThan(0.5)
  expect(frames.at(-1)![2]).toBe(0)
})

test('on a quick page change, the old page fades out and the screen stays empty for a moment before the new one fades in', async ({ page }) => {
  await mockProjects(page)
  await page.goto('/')

  await page.getByRole('link', { name: 'Browse projects' }).click()

  await expect(page.locator('main h1')).toHaveText('Projects')
  // Half of the 200 ms primary motion for the old page, then the pause.
  await expect(page.locator('main > *')).toHaveCSS('transition-delay', '0.25s')
  // The scrollbar thumb is hidden while the pages switch, so it does not jump while the old page is still in sight.
  await expect(page.locator('html')).toHaveCSS('scrollbar-color', 'rgba(0, 0, 0, 0) rgb(14, 17, 23)')
  await expect(page.locator('html')).toHaveCSS('scrollbar-color', 'rgb(48, 58, 77) rgb(14, 17, 23)')
})

test('on a slow connection, a page that takes longer than half a second shows a spinner in the middle, where home fades out first and the projects fade in after it', async ({ page }) => {
  await mockProjects(page)
  // The list page's code arrives two seconds late.
  await page.route('**/projectsRoute.lazy*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2000))
    await route.continue()
  })
  await page.goto('/')
  const spinner = page.getByTestId('page-spinner')

  await page.getByRole('link', { name: 'Browse projects' }).click()

  await page.waitForTimeout(300)
  await expect(spinner).toHaveCSS('opacity', '0')
  // Home fades out while the spinner fades in, and only then leaves.
  await expect(page.locator('main')).toHaveAttribute('data-waiting', 'true')
  await expect(page.locator('main h1')).toHaveText('Donate developer time to open source')
  await expect(page.locator('main > *')).toHaveCSS('transition-duration', '0.3s')
  await expect(page.locator('main > *')).toHaveCSS('opacity', '0')
  await expect(spinner).toHaveCSS('opacity', '1')
  await expect(spinner.getByRole('status')).toHaveText('Loading the page…')
  await expect(spinner.getByText('Loading the page…')).toHaveClass('visually-hidden')
  const box = (await spinner.getByRole('status').boundingBox())!
  // The spinner's frame covers the window up to the room the page keeps for a scrollbar.
  const frame = (await spinner.boundingBox())!
  expect(frame.height).toBe(page.viewportSize()!.height)
  expect(box.x + box.width / 2).toBeCloseTo(frame.x + frame.width / 2, 0)
  expect(box.y + box.height / 2).toBeCloseTo(frame.y + frame.height / 2, 0)
  // The page waits, invisible, until the spinner has faded out.
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeAttached()
  await expect(page.locator('main > *')).toHaveCSS('opacity', '0')
  await expect(page.locator('main > *')).toHaveCSS('opacity', '1')
  await expect(cards(page)).toHaveCount(12)
  await expect(spinner).toHaveCSS('opacity', '0')
  // First the spinner fades out, then the screen stays empty for a moment, then the page fades in.
  await expect(spinner).toHaveCSS('transition-duration', '0.3s')
  await expect(page.locator('main > *')).toHaveCSS('transition-delay', '0.45s')
})

test('a visitor filters the list by language, from the first page', async ({ page }) => {
  await mockProjects(page)
  await page.goto('/projects?page=2')
  await expect(cards(page)).toHaveCount(12)

  await page.getByLabel('Language').selectOption('Go')

  await expect(page).toHaveURL(/\/projects\?language=Go&pageSize=12$/)
  await expect(cards(page)).toHaveCount(10)
  await expect(page.getByRole('status').filter({ hasText: 'Showing' })).toHaveText('Showing 10 of 10 active projects.')
  for (const card of await cards(page).all()) await expect(card).toContainText('Go')
  expect(await axeViolations(page)).toEqual([])
})

test('a visitor can keep typing in the search field while the results change', async ({ page }) => {
  await mockProjects(page, 500)
  await page.goto('/projects')
  const field = page.getByLabel('Search projects')

  await field.pressSequentially('project-1', { delay: 400 })

  await expect(field).toHaveValue('project-1')
  await expect(page).toHaveURL(/q=project-1&pageSize=12$/)
  await expect(cards(page)).toHaveCount(11)
})

test('the cards take the place of the placeholders without moving or changing the page height, and fade in within 300 ms', async ({ page }) => {
  await mockProjects(page, 1000)
  await page.goto('/projects')
  const placeholder = page.getByTestId('card-skeleton').first()
  await expect(placeholder).toBeVisible()
  const before = await placeholder.boundingBox()
  const pageHeight = () => page.evaluate('document.documentElement.scrollHeight')
  const heightBefore = await pageHeight()

  const card = cards(page).first()
  await expect(card).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Pages' })).toBeVisible()
  const after = await card.boundingBox()

  // The placeholders keep room for the count and the page links, so the page and its scrollbar keep their size.
  expect(await pageHeight()).toBe(heightBefore)

  expect(after?.x).toBeCloseTo(before?.x ?? 0, 0)
  expect(after?.y).toBeCloseTo(before?.y ?? 0, 0)
  expect(after?.width).toBeCloseTo(before?.width ?? 0, 0)
  const { duration, delay } = await resultsFade(page)
  expect(duration).toBeGreaterThan(0)
  expect((duration + delay) * 1000).toBeLessThanOrEqual(300)
})

test('with reduced motion, the results change without a fade', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await mockProjects(page)
  await page.goto('/projects')

  const { duration } = await resultsFade(page)

  expect(duration).toBe(0)
})
