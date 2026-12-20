import { act } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderRoute } from '../../tests/renderRoute'

/** What the router passes to the browser's View Transitions API. */
type TransitionOptions = { update: () => Promise<void>; types: string[] }

const startViewTransition = vi.fn<(options: TransitionOptions) => { updateCallbackDone: Promise<void> }>((options) => ({ updateCallbackDone: options.update() }))

beforeEach(() => {
  startViewTransition.mockClear()
  // jsdom has neither; the router asks CSS.supports whether a transition can have a type.
  Object.assign(document, { startViewTransition })
  vi.stubGlobal('CSS', { supports: () => true })
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(null, { status: 401 }))))
})

afterEach(() => {
  Reflect.deleteProperty(document, 'startViewTransition')
  vi.unstubAllGlobals()
})

describe('page transition', () => {
  it('does not play when the app opens', async () => {
    await renderRoute('/')

    expect(startViewTransition).not.toHaveBeenCalled()
  })

  it('plays when another page opens, also when going back', async () => {
    const { router } = await renderRoute('/')

    await act(() => router.navigate({ to: '/projects' }))
    expect(startViewTransition).toHaveBeenCalledTimes(1)

    await act(async () => {
      router.history.back()
      await vi.waitFor(() => expect(router.state.location.pathname).toBe('/'))
    })
    expect(startViewTransition).toHaveBeenCalledTimes(2)
  })

  it('does not play when only the hash changes', async () => {
    const { router } = await renderRoute('/')

    await act(() => router.navigate({ to: '/', hash: 'main' }))

    expect(startViewTransition).not.toHaveBeenCalled()
  })
})
