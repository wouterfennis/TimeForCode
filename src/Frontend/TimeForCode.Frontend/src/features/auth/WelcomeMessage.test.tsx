import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderRoute } from '../../../tests/renderRoute'

/** Answers every API call for a signed-in user. */
function stubSession(isNewUser: boolean) {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = input instanceof Request ? input.url : String(input)
      return Promise.resolve(
        url.includes('/bff/session')
          ? Response.json({ isSignedIn: true, isNewUser, userId: 'u1', login: 'octocat' })
          : Response.json({ projects: [], totalCount: 0, pageNumber: 1, pageSize: 20 }),
      )
    }),
  )
}

const dismissButton = () => screen.queryByRole('button', { name: 'Dismiss' })

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  sessionStorage.clear()
})

describe('WelcomeMessage', () => {
  it.each(['/', '/projects'])('The new user who lands on %s dismisses the welcome message', async (path) => {
    stubSession(true)
    await renderRoute(path)
    const dismiss = await screen.findByRole('button', { name: 'Dismiss' })
    expect(screen.getAllByText(/^Welcome/)).toHaveLength(1)
    expect(dismiss.closest('output')).toHaveTextContent('Welcome to TimeForCode! Your account is ready.')

    fireEvent.click(dismiss)

    expect(dismissButton()).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('stays while the new user visits other pages, until they dismiss it', async () => {
    stubSession(true)
    const { router } = await renderRoute('/')
    await screen.findByRole('button', { name: 'Dismiss' })

    await act(() => router.navigate({ to: '/projects' }))
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    await act(() => router.navigate({ to: '/' }))

    expect(dismissButton()).not.toBeInTheDocument()
  })

  it('does not welcome a new user again after a reload', async () => {
    stubSession(true)
    const { unmount } = await renderRoute('/')
    await screen.findByRole('button', { name: 'Dismiss' })
    unmount()

    await renderRoute('/')
    await screen.findByText('Hello, octocat')

    expect(dismissButton()).not.toBeInTheDocument()
  })

  it('welcomes a new user when the browser blocks storage', async () => {
    const blocked = () => {
      throw new DOMException('Blocked', 'SecurityError')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
    stubSession(true)

    await renderRoute('/')

    expect(await screen.findByRole('button', { name: 'Dismiss' })).toBeInTheDocument()
  })

  it('does not welcome a user who signed in before', async () => {
    stubSession(false)

    await renderRoute('/')
    await screen.findByText('Hello, octocat')

    expect(dismissButton()).not.toBeInTheDocument()
  })
})
