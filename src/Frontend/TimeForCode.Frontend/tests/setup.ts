import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom has no layout, so it cannot scroll; the router restores the scroll position after every navigation.
window.scrollTo = () => {}

// Nor can it see what is in view. Browser tests cover what depends on it.
window.IntersectionObserver = class {
  observe = vi.fn<() => void>()
  disconnect = vi.fn<() => void>()
} as unknown as typeof IntersectionObserver

afterEach(() => {
  cleanup()
})
