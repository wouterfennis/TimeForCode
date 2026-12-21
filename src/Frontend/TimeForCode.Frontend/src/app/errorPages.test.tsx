import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axeViolations } from '../../tests/axe'
import { renderRoute } from '../../tests/renderRoute'
import { AppHeader } from './AppHeader'

vi.mock('./AppHeader', { spy: true })

/** A project that the page cannot show, so rendering the list fails. */
const brokenProject = null

const stubApi = (projects: unknown[]) => {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = input instanceof Request ? input.url : String(input)
      return Promise.resolve(
        url.includes('/api/donation/')
          ? Response.json({ projects, totalCount: projects.length, pageNumber: 1, pageSize: 20 })
          : new Response(null, { status: 401 }),
      )
    }),
  )
}

const pictures = () => screen.getByRole('main').querySelectorAll('img[alt=""]')

const heading = (name: string) => screen.findByRole('heading', { level: 1, name })

beforeEach(() => {
  stubApi([])
  // React and the router report every error they catch.
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.mocked(AppHeader).mockReset()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('the not-found page', () => {
  it('The user sees that a page does not exist', async () => {
    await renderRoute('/no-such-page')

    expect(await heading('Page not found')).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(document.title).toBe('Page not found – TimeForCode')
  })

  it.each([
    ['Go to the home page', 'Donate developer time to open source'],
    ['Browse projects', 'Projects'],
  ])('The user continues from the not-found page with "%s"', async (link, title) => {
    await renderRoute('/no-such-page')
    await heading('Page not found')

    fireEvent.click(within(screen.getByRole('main')).getByRole('link', { name: link }))

    expect(await heading(title)).toBeInTheDocument()
    expect(screen.queryByText('Page not found')).not.toBeInTheDocument()
  })

  it('makes room for a new page, so home fades in after it', async () => {
    const { router } = await renderRoute('/no-such-page')
    const content = (await heading('Page not found')).closest('main')!.firstElementChild

    await act(() => router.navigate({ to: '/' }))

    expect(screen.getByRole('main').firstElementChild).not.toBe(content)
  })

  it('has no automated accessibility violations', async () => {
    await renderRoute('/no-such-page')
    await heading('Page not found')

    expect(await axeViolations(document.body)).toEqual([])
  })
})

describe('the pictures', () => {
  it.each([
    ['/no-such-page', 'Page not found'],
    ['/projects', 'Something went wrong'],
  ])('shows one on %s, hidden from screen readers and with its space kept free', async (address, title) => {
    stubApi([brokenProject])

    await renderRoute(address)
    await heading(title)

    expect(pictures()).toHaveLength(1)
    expect(pictures()[0]).toHaveAttribute('width', '480')
    expect(pictures()[0]).toHaveAttribute('height', '300')
  })
})

describe('a picture that cannot be loaded', () => {
  it.each([
    ['/no-such-page', 'Page not found', '404'],
    ['/projects', 'Something went wrong', 'Oops'],
  ])('makes room for large text on %s', async (address, title, text) => {
    stubApi([brokenProject])
    await renderRoute(address)
    await heading(title)

    fireEvent.error(pictures()[0]!)

    expect(pictures()).toHaveLength(0)
    expect(screen.getByText(text)).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('the error page', () => {
  it('The user sees that a page is broken', async () => {
    stubApi([brokenProject])

    await renderRoute('/projects')

    expect(await heading('Something went wrong')).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(document.body).not.toHaveTextContent(/null|undefined|TypeError|at /i)
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(document.title).toBe('Something went wrong – TimeForCode')
    expect(await axeViolations(document.body)).toEqual([])
  })

  it('The user reloads a broken page', async () => {
    const reload = vi.fn<() => void>()
    vi.stubGlobal('location', { ...window.location, origin: window.location.origin, href: window.location.href, reload })
    stubApi([brokenProject])
    await renderRoute('/projects')
    await heading('Something went wrong')

    fireEvent.click(screen.getByRole('button', { name: 'Reload the page' }))

    expect(reload).toHaveBeenCalledOnce()
  })

  it('The user leaves a broken page', async () => {
    stubApi([brokenProject])
    await renderRoute('/projects')
    await heading('Something went wrong')
    stubApi([])

    fireEvent.click(screen.getByRole('link', { name: 'Go to the home page' }))

    expect(await heading('Donate developer time to open source')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument())
  })
})

describe('when the app shell is broken', () => {
  it('The user sees a message when the header is broken', async () => {
    vi.mocked(AppHeader).mockImplementation(() => {
      throw new Error('secret detail')
    })

    await renderRoute('/')

    expect(within(screen.getByRole('main')).getByRole('heading', { level: 1, name: 'Something went wrong' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toBeInTheDocument()
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()
    expect(document.body).not.toHaveTextContent('secret detail')
    expect(document.title).toBe('Something went wrong – TimeForCode')
    expect(await axeViolations(document.body)).toEqual([])
  })
})
