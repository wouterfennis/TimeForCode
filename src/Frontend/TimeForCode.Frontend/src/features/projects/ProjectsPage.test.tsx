import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from '@tanstack/react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axeViolations } from '../../../tests/axe'
import { projectsSettings } from './projects.settings'
import { loadProjects } from './projects'
import { validateProjectsSearch } from './projectsSearch'
import { ProjectsPage } from './ProjectsPage'

const project = {
  id: '1',
  name: 'widgets',
  fullName: 'acme/widgets',
  description: 'Widgets for everyone',
  githubUrl: 'https://github.com/acme/widgets',
  language: 'C#',
  ownerLogin: 'acme',
  ownerAvatarUrl: 'https://avatars.example/acme.png',
  stargazersCount: 3,
  openIssuesCount: 1,
}

const gadgets = { ...project, id: '2', name: 'gadgets', fullName: 'acme/gadgets', description: null, language: null }

const mockApi = (response: (request: Request) => Promise<Response>) => {
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** Whether the visitor asked the system for reduced motion. */
const stubReducedMotion = (reduce: boolean) => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query === '(prefers-reduced-motion: reduce)' }))
}

/** As if the visitor had scrolled down the list; jsdom itself never scrolls. */
const scrolledDown = () => {
  vi.stubGlobal('scrollY', 800)
}

const jsonResponse = (body: unknown, status = 200) => Promise.resolve(Response.json(body, { status }))

const projectsResponse = (projects: unknown[], totalCount = projects.length) => jsonResponse({ projects, totalCount, pageNumber: 1, pageSize: 12 })

const requestedQuery = (fetchMock: ReturnType<typeof mockApi>, call = 0) => new URL(fetchMock.mock.calls[call]![0].url).searchParams

/** Renders the page with its loader in a `main`, without the rest of the app shell. */
const renderPage = (address = '/projects') => {
  const rootRoute = createRootRoute({
    component: () => (
      <main>
        <Outlet />
      </main>
    ),
  })
  const projectsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/projects',
    validateSearch: validateProjectsSearch,
    loaderDeps: ({ search }) => search,
    loader: ({ deps, abortController }) => loadProjects(deps, abortController.signal),
    component: ProjectsPage,
  })
  const router = createRouter({ routeTree: rootRoute.addChildren([projectsRoute]), history: createMemoryHistory({ initialEntries: [address] }) })
  return { ...render(<RouterProvider router={router} />), router }
}

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('ProjectsPage', () => {
  it('shows a loading message while the projects are requested', async () => {
    mockApi(() => new Promise<Response>(() => {}))

    renderPage()

    expect(await screen.findByRole('status')).toHaveTextContent('Loading projects…')
  })

  it('shows a placeholder card for each project of the page while they load', async () => {
    mockApi(() => new Promise<Response>(() => {}))

    renderPage('/projects?pageSize=24')

    await screen.findByRole('status')
    expect(screen.getAllByTestId('card-skeleton')).toHaveLength(24)
  })

  it('keeps the current projects, marked as busy, while the next page loads', async () => {
    const fetchMock = mockApi(() => new Promise<Response>(() => {}))
    fetchMock.mockImplementationOnce(() => projectsResponse([project], 30))

    renderPage()
    fireEvent.click(await screen.findByRole('link', { name: 'Next' }))

    await waitFor(() => expect(screen.getByTestId('project-results')).toHaveAttribute('aria-busy', 'true'))
    expect(screen.getByRole('list', { name: 'Projects' })).toBeInTheDocument()
    expect(screen.queryByTestId('card-skeleton')).not.toBeInTheDocument()
  })

  it('dims the current projects from the click on another page, while the page still scrolls up', async () => {
    scrolledDown()
    mockApi(() => projectsResponse([project], 30))

    renderPage()
    fireEvent.click(await screen.findByRole('link', { name: 'Next' }))

    expect(screen.getByTestId('project-results')).toHaveAttribute('aria-busy', 'true')
    window.dispatchEvent(new Event('scrollend'))
    await waitFor(() => expect(screen.getByTestId('project-results')).toHaveAttribute('aria-busy', 'false'))
  })

  it('shows the new projects once they have loaded, no longer busy', async () => {
    const fetchMock = mockApi(() => projectsResponse([project], 30))

    renderPage()
    fireEvent.click(await screen.findByRole('link', { name: 'Next' }))

    await waitFor(() => expect(requestedQuery(fetchMock, 1).get('pageNumber')).toBe('2'))
    await waitFor(() => expect(screen.getByTestId('project-results')).toHaveAttribute('aria-busy', 'false'))
  })

  it('requests the page, page size, search text and language in the address', async () => {
    const fetchMock = mockApi(() => projectsResponse([project]))

    renderPage('/projects?page=2&pageSize=24&q=widg&language=C%23')
    await screen.findByRole('list', { name: 'Projects' })

    expect(Object.fromEntries(requestedQuery(fetchMock))).toEqual({ pageNumber: '2', pageSize: '24', searchText: 'widg', language: 'C#' })
  })

  it('requests the first page of 12 without search text or language by default', async () => {
    const fetchMock = mockApi(() => projectsResponse([project]))

    renderPage()
    await screen.findByRole('list', { name: 'Projects' })

    expect(Object.fromEntries(requestedQuery(fetchMock))).toEqual({ pageNumber: '1', pageSize: '12' })
  })

  it('requests the projects from the front-end origin only', async () => {
    const fetchMock = mockApi(() => projectsResponse([project]))

    renderPage()
    await screen.findByRole('list', { name: 'Projects' })

    const url = new URL(fetchMock.mock.calls[0]![0].url)
    expect(url.origin).toBe(window.location.origin)
    expect(url.pathname).toBe('/api/donation/v1/Project')
  })

  it('shows the projects as cards with how many there are in all', async () => {
    mockApi(() => projectsResponse([project, gadgets], 30))

    renderPage()

    const items = within(await screen.findByRole('list', { name: 'Projects' })).getAllByRole('article')
    expect(items).toHaveLength(2)
    expect(within(items[0]!).getByRole('link', { name: /acme\/widgets/ })).toHaveAttribute('href', project.githubUrl)
    expect(items[0]).toHaveTextContent('Widgets for everyone')
    expect(within(items[1]!).getByRole('link', { name: /acme\/gadgets/ })).toBeInTheDocument()
    expect(screen.getByText('Showing 2 of 30 active projects.', { ignore: 'output' })).toBeInTheDocument()
  })

  it('loads the images of the first row at once and those further down only when they come near', async () => {
    mockApi(() => projectsResponse(Array.from({ length: 6 }, (_, index) => ({ ...project, id: String(index), fullName: `acme/p${index}` })), 30))

    const { container } = renderPage()
    await screen.findByRole('list', { name: 'Projects' })

    const loading = [...container.querySelectorAll('article img')].map((image) => image.getAttribute('loading'))
    expect(loading).toEqual(['eager', 'eager', 'eager', 'eager', 'lazy', 'lazy'])
  })

  it('shows the last page instead of an empty list for a page past it', async () => {
    const fetchMock = mockApi((request) =>
      projectsResponse(new URL(request.url).searchParams.get('pageNumber') === '3' ? [project] : [], 30),
    )

    const { router } = renderPage('/projects?page=9')

    expect(within(await screen.findByRole('list', { name: 'Projects' })).getAllByRole('article')).toHaveLength(1)
    expect(requestedQuery(fetchMock, 1).get('pageNumber')).toBe('3')
    expect(router.state.location.search).toMatchObject({ page: 3 })
    expect(router.history.length).toBe(1)
  })

  it('shows an empty state when there are no active projects', async () => {
    mockApi(() => projectsResponse([]))

    renderPage()

    expect(await screen.findByText('There are no active projects yet.', { ignore: 'output' })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Projects' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument()
  })

  it('offers to clear the filters when no project matches them', async () => {
    const fetchMock = mockApi((request) => projectsResponse(new URL(request.url).searchParams.has('searchText') ? [] : [project]))

    renderPage('/projects?q=cobol&language=Go')
    expect(await screen.findByText('No projects match your search.', { ignore: 'output' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(await screen.findByRole('list', { name: 'Projects' })).toBeInTheDocument()
    expect(Object.fromEntries(requestedQuery(fetchMock, 1))).toEqual({ pageNumber: '1', pageSize: '12' })
  })

  it('shows an error when the page within the count comes back empty, instead of going nowhere', async () => {
    mockApi(() => projectsResponse([], 30))

    renderPage('/projects?page=3')

    expect(await screen.findByRole('alert')).toHaveTextContent('The projects could not be loaded.')
  })

  it.each([
    ['answers with a failure', () => jsonResponse({ title: 'Boom' }, 500)],
    ['answers without a project list', () => jsonResponse({})],
    ['answers without a total count', () => jsonResponse({ projects: [project], pageNumber: 1, pageSize: 12 })],
    ['cannot be reached', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('shows an error when the API %s', async (_, response) => {
    mockApi(response)

    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent('The projects could not be loaded.')
  })

  it('shows the projects after trying again once the API recovers', async () => {
    const fetchMock = mockApi(() => jsonResponse({ title: 'Boom' }, 500))

    renderPage()
    await screen.findByRole('alert')
    fetchMock.mockImplementation(() => projectsResponse([project]))
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('list', { name: 'Projects' })).toBeInTheDocument()
  })

  it('marks the current page in a labelled navigation', async () => {
    mockApi(() => projectsResponse([project], 30))

    renderPage('/projects?page=2')

    const pages = await screen.findByRole('navigation', { name: 'Pages' })
    expect(within(pages).getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
    expect(within(pages).getByRole('link', { name: 'Page 1' })).not.toHaveAttribute('aria-current')
    expect(within(pages).getByRole('link', { name: 'Previous' })).toBeInTheDocument()
    expect(within(pages).getByRole('link', { name: 'Next' })).toBeInTheDocument()
  })

  it('shows the next page when the visitor chooses Next', async () => {
    const fetchMock = mockApi(() => projectsResponse([project], 30))

    renderPage()
    fireEvent.click(await screen.findByRole('link', { name: 'Next' }))

    await waitFor(() => expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page'))
    expect(requestedQuery(fetchMock, 1).get('pageNumber')).toBe('2')
  })

  it.each([
    [false, 'smooth'],
    [true, 'auto'],
  ])('scrolls up to the top and moves the focus to the heading after Next (reduced motion: %s)', async (reduce, behavior) => {
    stubReducedMotion(reduce)
    scrolledDown()
    const scrollTo = vi.fn<(options: ScrollToOptions) => void>()
    vi.stubGlobal('scrollTo', scrollTo)
    mockApi(() => projectsResponse([project], 30))

    renderPage()
    fireEvent.click(await screen.findByRole('link', { name: 'Next' }))
    window.dispatchEvent(new Event('scrollend'))

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior })
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())
  })

  it('requests the next page at once, and shows it only once the page has scrolled up', async () => {
    scrolledDown()
    const fetchMock = mockApi(() => projectsResponse([project], 30))

    const { router } = renderPage()
    fireEvent.click(await screen.findByRole('link', { name: 'Next' }))
    // Well before the scroll's fallback of one second.
    await new Promise((resolve) => setTimeout(resolve, 100))

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(requestedQuery(fetchMock, 1).get('pageNumber')).toBe('2')
    expect(router.state.location.search).toMatchObject({ page: 1 })
    window.dispatchEvent(new Event('scrollend'))
    await waitFor(() => expect(router.state.location.search).toMatchObject({ page: 2 }))
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('follows a link the visitor chooses while the page scrolls up, instead of the page they clicked before', async () => {
    scrolledDown()
    mockApi(() => projectsResponse([project], 30))

    const { router } = renderPage()
    fireEvent.click(await screen.findByRole('link', { name: 'Next' }))
    await router.navigate({ to: '/projects', search: { language: 'C#' } })
    window.dispatchEvent(new Event('scrollend'))
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(router.state.location.search).toMatchObject({ page: 1, language: 'C#' })
  })

  it('goes to the last page the visitor chose while the page scrolls up, busy until it has loaded', async () => {
    scrolledDown()
    mockApi((request) =>
      new URL(request.url).searchParams.get('pageNumber') === '3' ? new Promise<Response>(() => {}) : projectsResponse([project], 30),
    )

    const { router } = renderPage()
    fireEvent.click(await screen.findByRole('link', { name: 'Next' }))
    fireEvent.click(screen.getByRole('link', { name: 'Page 3' }))
    window.dispatchEvent(new Event('scrollend'))
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(router.latestLocation.search).toMatchObject({ page: 3 })
    expect(screen.getByTestId('project-results')).toHaveAttribute('aria-busy', 'true')
  })

  it.each([
    ['/projects', 'Previous'],
    ['/projects?page=3', 'Next'],
  ])('leaves out a link past the first or last page on %s', async (address, missing) => {
    mockApi(() => projectsResponse([project], 30))

    renderPage(address)

    const pages = await screen.findByRole('navigation', { name: 'Pages' })
    expect(within(pages).queryByRole('link', { name: missing })).not.toBeInTheDocument()
  })

  it('shows no page navigation when every project fits on one page', async () => {
    mockApi(() => projectsResponse([project, gadgets]))

    renderPage()
    await screen.findByRole('list', { name: 'Projects' })

    expect(screen.queryByRole('navigation', { name: 'Pages' })).not.toBeInTheDocument()
  })

  it('shows the page size of the address in a labelled control', async () => {
    mockApi(() => projectsResponse([project], 30))

    renderPage('/projects?pageSize=48')

    expect(await screen.findByLabelText('Projects per page')).toHaveValue('48')
  })

  it('shows the first page at the chosen size and remembers the size', async () => {
    const fetchMock = mockApi(() => projectsResponse([project], 30))

    renderPage('/projects?page=2')
    await screen.findByRole('list', { name: 'Projects' })
    fireEvent.change(screen.getByLabelText('Projects per page'), { target: { value: '24' } })

    await waitFor(() => expect(Object.fromEntries(requestedQuery(fetchMock, 1))).toEqual({ pageNumber: '1', pageSize: '24' }))
    expect(localStorage.getItem(projectsSettings.pageSizeStorageKey)).toBe('24')
  })

  it('shows the search text and language of the address in labelled controls', async () => {
    mockApi(() => projectsResponse([project]))

    renderPage('/projects?q=widg&language=C%23')

    expect(await screen.findByLabelText('Search projects')).toHaveValue('widg')
    expect(screen.getByLabelText('Language')).toHaveValue('C#')
  })

  it('searches once the visitor stops typing, from the first page', async () => {
    const fetchMock = mockApi(() => projectsResponse([project], 30))

    renderPage('/projects?page=2')
    const field = await screen.findByLabelText('Search projects')
    for (const text of ['w', 'wi', 'wid']) fireEvent.change(field, { target: { value: text } })

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(Object.fromEntries(requestedQuery(fetchMock, 1))).toEqual({ pageNumber: '1', pageSize: '12', searchText: 'wid' })
    expect(field).toHaveValue('wid')
  })

  it('keeps a space at the end of the text, so the visitor can type the next word', async () => {
    const fetchMock = mockApi(() => projectsResponse([project], 30))

    renderPage()
    const field = await screen.findByLabelText('Search projects')
    fireEvent.change(field, { target: { value: 'wid ' } })

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(requestedQuery(fetchMock, 1).get('searchText')).toBe('wid')
    expect(field).toHaveValue('wid ')
  })

  it('replaces the address while the visitor types, instead of adding a history entry for every pause', async () => {
    const fetchMock = mockApi(() => projectsResponse([project], 30))

    const { router } = renderPage()
    const field = await screen.findByLabelText('Search projects')
    fireEvent.change(field, { target: { value: 'wid' } })
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    fireEvent.change(field, { target: { value: 'widget' } })
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))

    expect(router.history.length).toBe(1)
  })

  it('shows the projects in the chosen language, from the first page', async () => {
    const fetchMock = mockApi(() => projectsResponse([project], 30))

    renderPage('/projects?page=2&q=widg')
    fireEvent.change(await screen.findByLabelText('Language'), { target: { value: 'C#' } })

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(Object.fromEntries(requestedQuery(fetchMock, 1))).toEqual({ pageNumber: '1', pageSize: '12', searchText: 'widg', language: 'C#' })
  })

  it('announces the new number of projects after a search', async () => {
    mockApi((request) => projectsResponse(new URL(request.url).searchParams.has('searchText') ? [project] : [project, gadgets], 30))

    renderPage()
    await screen.findByRole('list', { name: 'Projects' })
    fireEvent.change(screen.getByLabelText('Search projects'), { target: { value: 'widg' } })

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Showing 1 of 30 active projects.'))
  })

  it('announces loading, the count and no matches through one live region that stays on the page', async () => {
    mockApi((request) => projectsResponse(new URL(request.url).searchParams.has('searchText') ? [] : [project], new URL(request.url).searchParams.has('searchText') ? 0 : 30))

    renderPage()
    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('Loading projects…')
    await waitFor(() => expect(status).toHaveTextContent('Showing 1 of 30 active projects.'))
    fireEvent.change(screen.getByLabelText('Search projects'), { target: { value: 'cobol' } })

    await waitFor(() => expect(status).toHaveTextContent('No projects match your search.'))
    expect(screen.getByRole('status')).toBe(status)
    expect(screen.getByText('No projects match your search.', { ignore: 'output' })).toBeVisible()
  })

  it('empties the search field and moves the focus to it when the visitor clears the filters', async () => {
    mockApi((request) => projectsResponse(new URL(request.url).searchParams.has('searchText') ? [] : [project]))

    renderPage('/projects?q=cobol')
    fireEvent.click(await screen.findByRole('button', { name: 'Clear filters' }))

    await waitFor(() => expect(screen.getByLabelText('Search projects')).toHaveValue(''))
    expect(screen.getByLabelText('Search projects')).toHaveFocus()
  })

  it('also clears text the visitor typed but has not searched for yet', async () => {
    mockApi((request) => projectsResponse(new URL(request.url).searchParams.has('language') ? [] : [project]))

    const { router } = renderPage('/projects?language=Rust')
    const clear = await screen.findByRole('button', { name: 'Clear filters' })
    fireEvent.change(screen.getByLabelText('Search projects'), { target: { value: 'fo' } })
    fireEvent.click(clear)
    await new Promise((resolve) => setTimeout(resolve, projectsSettings.searchDelayMs + 100))

    expect(screen.getByLabelText('Search projects')).toHaveValue('')
    expect(router.state.location.search).toMatchObject({ q: '', language: '' })
  })

  it('has no automated accessibility violations in the list state', async () => {
    mockApi(() => projectsResponse([project, gadgets], 30))

    const { container } = renderPage()
    await screen.findByRole('list', { name: 'Projects' })

    expect(await axeViolations(container)).toEqual([])
  })
})
