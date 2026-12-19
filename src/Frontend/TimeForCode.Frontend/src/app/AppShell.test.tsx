import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axeViolations } from '../../tests/axe'
import { renderRoute } from '../../tests/renderRoute'

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = input instanceof Request ? input.url : String(input)
      return Promise.resolve(
        url.includes('/bff/session')
          ? new Response(null, { status: 401 })
          : Response.json({ projects: [], totalCount: 0, pageNumber: 1, pageSize: 20 }),
      )
    }),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})

async function openProjects() {
  fireEvent.click(within(screen.getByRole('navigation', { name: 'Primary' })).getByRole('link', { name: 'Projects' }))
  return screen.findByRole('heading', { level: 1, name: 'Projects' })
}

describe('AppShell', () => {
  it('shows the logo, the Projects link and the session controls in the header', async () => {
    await renderRoute('/')

    const header = within(screen.getByRole('banner'))
    expect(header.getByRole('link', { name: 'TimeForCode' })).toHaveAttribute('href', '/')
    expect(header.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects')
    expect(await header.findByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('shows the page in the main landmark and links to the source code in the footer', async () => {
    await renderRoute('/')

    expect(within(screen.getByRole('main')).getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Source code on GitHub' })).toBeInTheDocument()
    await screen.findByRole('link', { name: 'Sign in' })
  })

  it('starts with a link that skips to the main content', async () => {
    const { container } = await renderRoute('/')

    const firstFocusable = container.querySelector('a, button, input, select, textarea, [tabindex]')
    expect(firstFocusable).toHaveAccessibleName('Skip to content')
    expect(firstFocusable).toHaveAttribute('href', `#${screen.getByRole('main').id}`)
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1')
    await screen.findByRole('link', { name: 'Sign in' })
  })

  it('leaves the focus alone when the app is first opened', async () => {
    await renderRoute('/')
    await screen.findByRole('link', { name: 'Sign in' })

    expect(document.body).toHaveFocus()
  })

  it('moves the focus to the heading of the new page and announces its title', async () => {
    await renderRoute('/')

    const heading = await openProjects()

    expect(heading).toHaveFocus()
    await waitFor(() => expect(screen.getByTestId('route-announcer')).toHaveTextContent('Projects – TimeForCode'))
  })

  it('gives each page its own document title', async () => {
    await renderRoute('/')
    expect(document.title).toBe('TimeForCode')

    await openProjects()

    expect(document.title).toBe('Projects – TimeForCode')
  })

  it('marks the current page in the navigation', async () => {
    await renderRoute('/')

    await openProjects()

    expect(within(screen.getByRole('navigation')).getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page')
  })

  it('returns to the page the visitor navigated to after signing in', async () => {
    await renderRoute('/')
    await screen.findByRole('link', { name: 'Sign in' })

    await openProjects()

    await waitFor(() => expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/bff/login?returnUrl=%2Fprojects'))
  })

  it.each(['/', '/projects'])('has no automated accessibility violations on %s', async (path) => {
    const { container } = await renderRoute(path)
    await screen.findByRole('heading', { level: 1 })
    await screen.findByRole('link', { name: 'Sign in' })

    expect(await axeViolations(container)).toEqual([])
  })
})
