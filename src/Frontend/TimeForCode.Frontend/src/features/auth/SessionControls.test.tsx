import { fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axeViolations } from '../../../tests/axe'
import { renderWithRouter } from '../../../tests/renderRoute'
import { SessionControls } from './SessionControls'
import { SessionProvider } from './SessionProvider'

const renderControls = () =>
  renderWithRouter(
    <SessionProvider>
      <SessionControls />
    </SessionProvider>,
  )

afterEach(() => {
  vi.unstubAllGlobals()
})

function stubFetch(handler: (url: string, init?: RequestInit) => Response) {
  const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>((url, init) => Promise.resolve(handler(url, init)))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const signedIn = (isNewUser = false) => Response.json({ isSignedIn: true, isNewUser, userId: 'u1', login: 'octocat' })

/** Opens the account menu, once the session has loaded. */
async function openAccountMenu() {
  fireEvent.click(await screen.findByRole('button', { name: 'Account' }))
}

describe('SessionControls', () => {
  it('offers to sign in when nobody is signed in', async () => {
    stubFetch(() => new Response(null, { status: 401 }))

    renderControls()

    const link = await screen.findByRole('link', { name: 'Sign in' })
    expect(link.getAttribute('href')).toMatch(/^\/bff\/login\?returnUrl=/)
  })

  it('shows the signed-in user as an account button with their initial', async () => {
    stubFetch(() => signedIn())

    renderControls()

    const account = await screen.findByRole('button', { name: 'Account' })
    expect(account).toHaveAttribute('aria-expanded', 'false')
    expect(account).toHaveTextContent('O')
    expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull()
  })

  it('opens an account menu that shows who is signed in and offers to sign out', async () => {
    stubFetch(() => signedIn())
    renderControls()

    await openAccountMenu()

    expect(screen.getByRole('button', { name: 'Account' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Signed in as octocat')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeVisible()
  })

  it('closes the account menu on Escape, with the focus back on its button, and on a click elsewhere', async () => {
    stubFetch(() => signedIn())
    renderControls()
    await openAccountMenu()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getByRole('button', { name: 'Account' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('button', { name: 'Account' })).toHaveFocus()

    await openAccountMenu()
    fireEvent.pointerDown(document.body)
    expect(screen.getByRole('button', { name: 'Account' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('welcomes a user on their first sign-in', async () => {
    stubFetch(() => signedIn(true))

    renderControls()

    expect(await screen.findByText('Welcome! Your profile has been created.')).toBeTruthy()
  })

  it('signs out through the BFF and then offers to sign in again', async () => {
    let isSignedIn = true
    const fetchMock = stubFetch((url) => {
      if (url === '/bff/logout') {
        isSignedIn = false
        return new Response(null, { status: 204 })
      }
      return isSignedIn ? signedIn() : new Response(null, { status: 401 })
    })
    renderControls()
    await openAccountMenu()

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledWith('/bff/logout', expect.objectContaining({ method: 'POST' }))
  })

  it('tells the user when the session cannot be checked', async () => {
    stubFetch(() => new Response(null, { status: 500 }))

    renderControls()

    expect(await screen.findByRole('alert')).toBeTruthy()
  })

  it('has no automated accessibility violations', async () => {
    stubFetch(() => signedIn(true))
    const { container } = renderControls()
    await openAccountMenu()

    expect(await axeViolations(container)).toEqual([])
  })
})
