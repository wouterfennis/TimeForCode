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

/** A signed-in session as the BFF returns it. */
const signedIn = (isNewUser = false) => Response.json({ isSignedIn: true, isNewUser, userId: 'u1', login: 'octocat' })

const signedOut = () => new Response(null, { status: 401 })

const impact = { hoursReceived: 20, hoursLogged: 5, progressPercentage: 25, donorCount: 1, contributorCount: 1 }

/** The answers a test can replace. */
type Answers = {
  projectList?: () => Response | Promise<Response>
  summary?: () => Response
  statistics?: () => Response
  session?: () => Response
}

/** Answers the API calls of the home page; returns the mock, so a test can see what was requested. */
function stubApi({
  projectList = () => listOf(3),
  summary = () => Response.json(impact),
  statistics = () => Response.json({ totalHoursLogged: 20, organizationsSupported: 2 }),
  session = signedOut,
}: Answers = {}) {
  const fetchMock = vi.fn<(input: RequestInfo | URL) => Promise<Response>>((input) => {
    const { pathname } = new URL(input instanceof Request ? input.url : String(input), window.location.origin)
    if (pathname === '/api/donation/v1/Project') return Promise.resolve(projectList())
    if (pathname.endsWith('/public-summary')) return Promise.resolve(summary())
    if (pathname === '/api/reporting/v1/reporting/statistics') return Promise.resolve(statistics())
    if (pathname === '/bff/session') return Promise.resolve(session())
    return Promise.resolve(new Response(null, { status: 204 }))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** The first page of the list for a platform with `count` projects, cut to the thirty the page asks for. */
const listOf = (count: number) => Response.json({ projects: projects(count).slice(0, 30), totalCount: count, pageNumber: 1, pageSize: 30 })

/** The image the spotlight shows now. */
const spotlightImage = () => screen.getByTestId('spotlight').querySelector('[data-position="current"] img')!.getAttribute('src')

const featured = () => screen.findByRole('list', { name: 'Featured projects' })

/** Moves the clock forward, for what the router remembers. */
function passTime(minutes: number) {
  const later = Date.now() + minutes * 60 * 1000
  vi.spyOn(Date, 'now').mockReturnValue(later)
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  sessionStorage.clear()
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
    expect(urls).toContain(`${window.location.origin}/api/donation/v1/Project?pageSize=30`)
  })

  it('shows the next eight projects as recently added, with images that load when they come near', async () => {
    stubApi({ projectList: () => listOf(12) })

    await renderRoute('/')

    const cards = within(await screen.findByRole('list', { name: 'Recently added' })).getAllByRole('article')
    expect(cards).toHaveLength(8)
    expect(cards[0]).toHaveTextContent('acme/project-4')
    expect(cards[0]!.querySelector('img')).toHaveAttribute('loading', 'lazy')
  })

  it('shows the remaining projects with stars as popular, the most stars first', async () => {
    const stars = [9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 5, 0, 70]
    const list = projects(14).map((project, index) => ({ ...project, stargazersCount: stars[index] }))
    stubApi({ projectList: () => Response.json({ projects: list, totalCount: 14, pageNumber: 1, pageSize: 30 }) })

    await renderRoute('/')

    const names = within(await screen.findByRole('list', { name: 'Popular on GitHub' })).getAllByRole('heading', { level: 3 })
    expect(names.map((name) => name.textContent)).toEqual([expect.stringContaining('acme/project-14'), expect.stringContaining('acme/project-12')])
  })

  it('shows no rows when the spotlight has all projects', async () => {
    stubApi({ projectList: () => listOf(3) })

    await renderRoute('/')
    await featured()

    expect(screen.queryByRole('heading', { name: 'Recently added' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Popular on GitHub' })).not.toBeInTheDocument()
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
    expect(screen.getAllByTestId('card-skeleton')).toHaveLength(7)
  })

  it('shows the same projects at once, without a new request, when the visitor returns', async () => {
    const fetchMock = stubApi()
    const { router } = await renderRoute('/')
    await featured()
    const featuredRequests = () => fetchMock.mock.calls.filter(([input]) => input instanceof Request && input.url.includes('pageSize=30')).length

    await act(() => router.navigate({ to: '/projects' }))
    await act(() => router.navigate({ to: '/' }))

    expect(screen.getByRole('list', { name: 'Featured projects' })).toBeInTheDocument()
    expect(screen.queryByTestId('card-skeleton')).not.toBeInTheDocument()
    expect(featuredRequests()).toBe(1)
  })

  it('keeps the projects on the page when the visitor returns after a while and the API fails', async () => {
    const answers = [listOf(3)]
    const fetchMock = stubApi({ projectList: () => answers.shift() ?? new Response(null, { status: 500 }) })
    const { router } = await renderRoute('/')
    const cards = await featured()
    expect(cards).toBeInTheDocument()

    await act(() => router.navigate({ to: '/projects' }))
    const requests = fetchMock.mock.calls.length
    passTime(60)
    await act(() => router.navigate({ to: '/' }))
    await act(async () => {})

    expect(screen.getByRole('list', { name: 'Featured projects' })).toBeInTheDocument()
    expect(fetchMock.mock.calls).toHaveLength(requests)
  })

  it('loads the projects again when the visitor returns after a failure', async () => {
    const answers = [new Response(null, { status: 500 }), listOf(3)]
    stubApi({ projectList: () => answers.shift() ?? listOf(3) })
    const { router } = await renderRoute('/')
    await waitFor(() => expect(screen.queryByTestId('card-skeleton')).not.toBeInTheDocument())

    await act(() => router.navigate({ to: '/projects' }))
    await act(() => router.navigate({ to: '/' }))

    expect(await featured()).toBeInTheDocument()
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

  it('The user learns what the platform is for', async () => {
    stubApi()

    await renderRoute('/')

    expect(screen.getByRole('heading', { level: 1, name: 'Donate developer time to open source' })).toBeInTheDocument()
    const steps = within(screen.getByRole('list', { name: 'How it works' })).getAllByRole('heading', { level: 3 })
    expect(steps.map((step) => step.textContent)).toEqual(['Find', 'Pledge', 'Track'])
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

    const cards = within(await featured())
    expect(cards.getAllByRole('article')).toHaveLength(3)
    const summaries = () => fetchMock.mock.calls.filter(([input]) => input instanceof Request && input.url.endsWith('/public-summary'))
    await waitFor(() => expect(summaries()).toHaveLength(3))
    expect(cards.queryByText(/hours? logged/)).not.toBeInTheDocument()
  })

  it('The user sees the impact of the platform', async () => {
    stubApi()

    await renderRoute('/')

    const totals = within(await screen.findByRole('list', { name: 'Our impact so far' })).getAllByRole('listitem')
    expect(totals.map((total) => total.textContent)).toEqual(['20 hours logged', '2 organizations supported'])
  })

  it.each([
    ['nobody has logged hours yet', () => Response.json({ totalHoursLogged: 0, organizationsSupported: 0 })],
    ['the totals cannot be loaded', () => new Response(null, { status: 502 })],
  ])('shows no impact when %s', async (_, statistics) => {
    stubApi({ statistics })

    await renderRoute('/')
    await featured()

    expect(screen.queryByRole('heading', { name: 'Our impact so far' })).not.toBeInTheDocument()
  })

  it('The signed-in user is greeted by name, until they sign out', async () => {
    let session = () => signedIn()
    stubApi({ session: () => session() })
    await renderRoute('/')
    expect(await within(screen.getByRole('main')).findByText('Hello, octocat')).toBeInTheDocument()

    session = signedOut
    fireEvent.click(screen.getByRole('button', { name: 'Account' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    await waitFor(() => expect(screen.queryByText('Hello, octocat')).not.toBeInTheDocument())
  })

  it('The new user dismisses the welcome message', async () => {
    stubApi({ session: () => signedIn(true) })
    await renderRoute('/')
    const dismiss = await screen.findByRole('button', { name: 'Dismiss' })
    expect(screen.getAllByText(/^Welcome/)).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('Welcome to TimeForCode! Your account is ready.')

    fireEvent.click(dismiss)

    expect(screen.queryByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('welcomes a new user only once', async () => {
    stubApi({ session: () => signedIn(true) })
    const { router } = await renderRoute('/')
    await screen.findByRole('button', { name: 'Dismiss' })

    await act(() => router.navigate({ to: '/projects' }))
    await act(() => router.navigate({ to: '/' }))

    expect(screen.getByText('Hello, octocat')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument()
  })

  it('welcomes a new user when the browser blocks storage', async () => {
    const blocked = () => {
      throw new DOMException('Blocked', 'SecurityError')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
    stubApi({ session: () => signedIn(true) })

    await renderRoute('/')

    expect(await screen.findByText('Welcome to TimeForCode! Your account is ready.')).toBeInTheDocument()
  })

  it('does not welcome a user who signed in before', async () => {
    stubApi({ session: () => signedIn() })

    await renderRoute('/')
    await screen.findByText('Hello, octocat')

    expect(screen.queryByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument()
  })

  it.each([
    ['a visitor', signedOut],
    ['a new user', () => signedIn(true)],
  ])('has no automated accessibility violations for %s', async (_, session) => {
    stubApi({ session })
    await renderRoute('/')
    await screen.findAllByText('5 hours logged')
    await screen.findByRole('list', { name: 'Our impact so far' })

    expect(await axeViolations(document.body)).toEqual([])
  })
})
