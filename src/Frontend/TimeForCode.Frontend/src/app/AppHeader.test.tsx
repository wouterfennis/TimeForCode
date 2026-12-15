import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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

/** The menu button; jsdom ignores media queries, so it sees the desktop layout, where the button is hidden. */
function menuButton() {
  return screen.getByRole('button', { name: 'Menu', hidden: true })
}

/** The Projects link inside the menu (the header has its own for wide screens). */
function projectsInMenu() {
  const menu = document.getElementById(menuButton().getAttribute('aria-controls') ?? '')!
  return within(menu).getByRole('link', { name: 'Projects', hidden: true })
}

describe('AppHeader menu (phones)', () => {
  it('opens and closes the menu that holds the navigation', async () => {
    await renderRoute('/')

    expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
    expect(projectsInMenu()).toHaveAttribute('href', '/projects')

    fireEvent.click(menuButton())
    expect(menuButton()).toHaveAttribute('aria-expanded', 'true')

    fireEvent.click(menuButton())
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes on Escape and gives the focus back to the menu button', async () => {
    await renderRoute('/')
    fireEvent.click(menuButton())

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
    expect(menuButton()).toHaveFocus()
  })

  it('closes after a navigation from the menu', async () => {
    await renderRoute('/')
    fireEvent.click(menuButton())

    fireEvent.click(projectsInMenu())
    await screen.findByRole('heading', { level: 1, name: 'Projects' })

    expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
  })
})
