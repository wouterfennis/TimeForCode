import { render, screen, within } from '@testing-library/react'
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axeViolations } from '../../../tests/axe'
import { loadProjects } from './projects'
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
}

function mockApi(response: () => Promise<Response>) {
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>(() => response())
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function jsonResponse(body: unknown, status = 200) {
  return Promise.resolve(Response.json(body, { status }))
}

/** Renders the page with its loader, without the app shell. */
function renderPage() {
  const rootRoute = createRootRoute()
  const projectsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/projects', loader: ({ abortController }) => loadProjects(abortController.signal), component: ProjectsPage })
  const router = createRouter({ routeTree: rootRoute.addChildren([projectsRoute]), history: createMemoryHistory({ initialEntries: ['/projects'] }) })
  return render(<RouterProvider router={router} />)
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ProjectsPage', () => {
  it('shows a loading message while the projects are requested', async () => {
    mockApi(() => new Promise<Response>(() => {}))

    renderPage()

    expect(await screen.findByRole('status')).toHaveTextContent('Loading projects…')
  })

  it('lists the active projects returned by the API', async () => {
    mockApi(() =>
      jsonResponse({
        projects: [project, { ...project, id: '2', name: 'gadgets', fullName: 'acme/gadgets', description: null, language: null }],
        totalCount: 2,
        pageNumber: 1,
        pageSize: 20,
      }),
    )

    renderPage()

    const items = within(await screen.findByRole('list', { name: 'Projects' })).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(within(items[0]!).getByRole('link', { name: 'acme/widgets' })).toHaveAttribute('href', project.githubUrl)
    expect(items[0]).toHaveTextContent('Widgets for everyone')
    expect(items[0]).toHaveTextContent('C#')
    expect(items[1]).toHaveTextContent('acme/gadgets')
  })

  it('says how many active projects there are when the API returns only the first page', async () => {
    mockApi(() => jsonResponse({ projects: [project], totalCount: 35, pageNumber: 1, pageSize: 20 }))

    renderPage()

    expect(await screen.findByText('Showing 1 of 35 active projects.')).toBeInTheDocument()
  })

  it('does not mention a total when every active project is shown', async () => {
    mockApi(() => jsonResponse({ projects: [project], totalCount: 1, pageNumber: 1, pageSize: 20 }))

    renderPage()
    await screen.findByRole('list', { name: 'Projects' })

    expect(screen.queryByText(/Showing \d+ of \d+/)).not.toBeInTheDocument()
  })

  it('requests the projects from the front-end origin only', async () => {
    const fetchMock = mockApi(() => jsonResponse({ projects: [], totalCount: 0, pageNumber: 1, pageSize: 20 }))

    renderPage()
    await screen.findByText('There are no active projects yet.')

    const url = new URL(fetchMock.mock.calls[0]![0].url)
    expect(url.origin).toBe(window.location.origin)
    expect(url.pathname).toBe('/api/donation/v1/Project')
  })

  it('shows an empty state when there are no active projects', async () => {
    mockApi(() => jsonResponse({ projects: [], totalCount: 0, pageNumber: 1, pageSize: 20 }))

    renderPage()

    expect(await screen.findByText('There are no active projects yet.')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Projects' })).not.toBeInTheDocument()
  })

  it('shows an error when the API answers with a failure', async () => {
    mockApi(() => jsonResponse({ title: 'Boom' }, 500))

    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent('The projects could not be loaded. Try again later.')
  })

  it('shows an error when a successful response has no project list', async () => {
    mockApi(() => jsonResponse({}))

    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent('The projects could not be loaded. Try again later.')
  })

  it('shows an error when a successful response has no total count', async () => {
    mockApi(() => jsonResponse({ projects: [project], pageNumber: 1, pageSize: 20 }))

    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent('The projects could not be loaded. Try again later.')
  })

  it('shows an error when the request cannot be made', async () => {
    mockApi(() => Promise.reject(new TypeError('Failed to fetch')))

    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent('The projects could not be loaded. Try again later.')
  })

  it('has no automated accessibility violations in the list state', async () => {
    mockApi(() => jsonResponse({ projects: [project], totalCount: 1, pageNumber: 1, pageSize: 20 }))

    const { container } = renderPage()
    await screen.findByRole('list', { name: 'Projects' })

    expect(await axeViolations(container)).toEqual([])
  })
})
