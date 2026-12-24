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

/** The transition of the element that fades the results in, in seconds. */
const resultsFade = (page: Page) =>
  page.getByRole('list', { name: 'Projects' }).evaluate((list) => {
    const style = list.ownerDocument.defaultView!.getComputedStyle(list.parentElement!)
    return { duration: Number.parseFloat(style.transitionDuration), delay: Number.parseFloat(style.transitionDelay) }
  })

for (const width of [320, 1280]) {
  test(`at ${width} px wide, a visitor reaches the project list from home, on a page that meets WCAG 2.2 AA`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await mockProjects(page)
    await page.goto('/')

    await page.getByRole('link', { name: 'Browse projects' }).click()

    await expect(page).toHaveURL(/\/projects$/)
    await expect(cards(page)).toHaveCount(12)
    await expect(page.getByText('Showing 12 of 30 active projects.')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeFocused()
    expect(await axeViolations(page)).toEqual([])
  })
}

test('a visitor browses to page 2, which a reload keeps', async ({ page }) => {
  await mockProjects(page)
  await page.goto('/projects')
  await expect(cards(page)).toHaveCount(12)

  await page.getByRole('link', { name: 'Next' }).click()

  await expect(page).toHaveURL(/\/projects\?page=2$/)
  await expect(page.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
  await expect(cards(page).first()).toContainText('acme/project-13')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await page.reload()
  await expect(cards(page).first()).toContainText('acme/project-13')
})

test('from far down the list, the page first scrolls up smoothly and only then changes the cards', async ({ page }) => {
  await mockProjects(page)
  await page.goto('/projects?pageSize=24')
  await expect(cards(page)).toHaveCount(24)
  await page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
  // Each frame: how far down the page is, and which project comes first.
  await page.evaluate(`(() => {
    window.recordedFrames = []
    const record = () => {
      window.recordedFrames.push([window.scrollY, document.querySelector('article h2')?.textContent ?? ''])
      if (window.recordedFrames.length < 120) requestAnimationFrame(record)
    }
    requestAnimationFrame(record)
  })()`)

  await page.getByRole('link', { name: 'Next' }).click()

  await expect(cards(page).first()).toContainText('acme/project-25')
  const frames = (await page.evaluate('window.recordedFrames')) as [number, string][]
  const changedBeforeTop = frames.filter(([scrollY, first]) => scrollY > 0 && !first.startsWith('acme/project-1 '))
  const scrollPositions = new Set(frames.map(([scrollY]) => scrollY))
  expect(changedBeforeTop).toEqual([])
  expect(scrollPositions.size).toBeGreaterThan(3)
})

test('a visitor filters the list by language, from the first page', async ({ page }) => {
  await mockProjects(page)
  await page.goto('/projects?page=2')
  await expect(cards(page)).toHaveCount(12)

  await page.getByLabel('Language').selectOption('Go')

  await expect(page).toHaveURL(/\/projects\?language=Go$/)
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
  await expect(page).toHaveURL(/q=project-1$/)
  await expect(cards(page)).toHaveCount(11)
})

test('the cards take the place of the placeholders without moving, and fade in within 300 ms', async ({ page }) => {
  await mockProjects(page, 1000)
  await page.goto('/projects')
  const placeholder = page.getByTestId('card-skeleton').first()
  await expect(placeholder).toBeVisible()
  const before = await placeholder.boundingBox()

  const card = cards(page).first()
  await expect(card).toBeVisible()
  const after = await card.boundingBox()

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
