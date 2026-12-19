import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axeViolations } from '../../../tests/axe'
import { renderRoute } from '../../../tests/renderRoute'

/** Active projects as the Donation API returns them. */
const projects = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: `p${index + 1}`,
    name: `project-${index + 1}`,
    fullName: `acme/project-${index + 1}`,
    githubUrl: `https://github.com/acme/project-${index + 1}`,
    ownerLogin: 'acme',
    ownerAvatarUrl: 'https://avatars.githubusercontent.com/u/1',
  }))

const impact = { hoursReceived: 20, hoursLogged: 5, progressPercentage: 25, donorCount: 1, contributorCount: 1 }

/** Answers the API calls of the home page; returns the mock, so a test can see what was requested. */
function stubApi({ projectList = () => listOf(3), summary = () => Response.json(impact) }: { projectList?: () => Response | Promise<Response>; summary?: () => Response } = {}) {
  const fetchMock = vi.fn<(input: RequestInfo | URL) => Promise<Response>>((input) => {
    const { pathname } = new URL(input instanceof Request ? input.url : String(input), window.location.origin)
    if (pathname === '/api/donation/v1/Project') return Promise.resolve(projectList())
    if (pathname.endsWith('/public-summary')) return Promise.resolve(summary())
    return Promise.resolve(new Response(null, { status: 401 }))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** The first page of the list for a platform with `count` projects, cut to the requested three. */
const listOf = (count: number) => Response.json({ projects: projects(count).slice(0, 3), totalCount: count, pageNumber: 1, pageSize: 3 })

/** The image the spotlight shows now. */
const spotlightImage = () => screen.getByTestId('spotlight').querySelector<HTMLElement>('[data-position="current"]')!.style.backgroundImage

const featured = () => screen.findByRole('list', { name: 'Featured projects' })

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('HomePage', () => {
  it('The user sees up to three featured projects', async () => {
    const fetchMock = stubApi({ projectList: () => listOf(5) })

    await renderRoute('/')

    const names = within(await featured()).getAllByRole('heading', { level: 3 })
    expect(names.map((name) => name.textContent)).toEqual([
      expect.stringContaining('acme/project-1'),
      expect.stringContaining('acme/project-2'),
      expect.stringContaining('acme/project-3'),
    ])
    const urls = fetchMock.mock.calls.map(([input]) => (input instanceof Request ? input.url : String(input)))
    expect(urls).toContain(`${window.location.origin}/api/donation/v1/Project?pageSize=3`)
  })

  it.each([
    ['there are no active projects', () => listOf(0)],
    ['the projects cannot be loaded', () => new Response(null, { status: 500 })],
  ])('The user sees no featured section without projects (%s)', async (_, projectList) => {
    stubApi({ projectList })

    await renderRoute('/')

    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Featured projects' })).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.queryByTestId('spotlight')).not.toBeInTheDocument()
  })

  it('The user sees the focused project in the spotlight', async () => {
    stubApi()
    await renderRoute('/')
    const list = within(await featured())
    expect(spotlightImage()).toContain('acme/project-1')

    act(() => list.getByRole('link', { name: /project-2/ }).focus())
    expect(spotlightImage()).toContain('acme/project-2')

    fireEvent.pointerEnter(list.getByRole('link', { name: /project-3/ }))
    expect(spotlightImage()).toContain('acme/project-3')
  })

  it('shows placeholder cards while the projects load', async () => {
    stubApi({ projectList: () => new Promise<Response>(() => {}) })

    await renderRoute('/')

    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Loading projects…')
    expect(screen.getAllByTestId('card-skeleton')).toHaveLength(3)
  })

  it('shows the same projects at once, without a new request, when the visitor returns', async () => {
    const fetchMock = stubApi()
    const { router } = await renderRoute('/')
    await featured()
    const featuredRequests = () => fetchMock.mock.calls.filter(([input]) => input instanceof Request && input.url.includes('pageSize=3')).length

    await act(() => router.navigate({ to: '/projects' }))
    await act(() => router.navigate({ to: '/' }))

    expect(screen.getByRole('list', { name: 'Featured projects' })).toBeInTheDocument()
    expect(screen.queryByTestId('card-skeleton')).not.toBeInTheDocument()
    expect(featuredRequests()).toBe(1)
  })

  it('still loads the projects when the visitor left before they arrived', async () => {
    let answer: (response: Response) => void = () => {}
    stubApi({ projectList: () => new Promise<Response>((resolve) => { answer = resolve }) })
    const { router } = await renderRoute('/')
    const answerHome = answer

    await act(() => router.navigate({ to: '/projects' }))
    await act(() => router.navigate({ to: '/' }))
    await act(async () => answerHome(listOf(3)))

    expect(await featured()).toBeInTheDocument()
  })

  it('offers to browse the projects', async () => {
    stubApi()

    await renderRoute('/')

    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Browse projects' })).toHaveAttribute('href', '/projects')
  })

  it('The user sees how much time a featured project has received', async () => {
    const fetchMock = stubApi()

    await renderRoute('/')

    const [card] = within(await featured()).getAllByRole('article')
    expect(await within(card!).findByText('5 hours logged')).toBeInTheDocument()
    expect(within(card!).getByText('25% of pledged time')).toBeInTheDocument()
    const paths = fetchMock.mock.calls.map(([input]) => new URL(input instanceof Request ? input.url : String(input), window.location.origin).pathname)
    expect(paths).toContain('/api/reporting/v1/reporting/project/p1/public-summary')
  })

  it.each([
    ['the summary cannot be loaded', () => new Response(null, { status: 502 })],
    ['nobody has pledged time yet', () => Response.json({ ...impact, hoursReceived: 0, hoursLogged: 0, progressPercentage: 0 })],
  ])('shows the card without hours when %s', async (_, summary) => {
    const fetchMock = stubApi({ summary })

    await renderRoute('/')

    expect(within(await featured()).getAllByRole('article')).toHaveLength(3)
    await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(4))
    expect(screen.queryByText(/hours? logged/)).not.toBeInTheDocument()
  })

  it('has no automated accessibility violations', async () => {
    stubApi()
    const { container } = await renderRoute('/')
    await screen.findAllByText('5 hours logged')

    expect(await axeViolations(container)).toEqual([])
  })
})
