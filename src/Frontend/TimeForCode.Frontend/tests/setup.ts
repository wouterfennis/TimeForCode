import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom has no layout, so it cannot scroll; the router restores the scroll position after every navigation.
window.scrollTo = () => {}

// Nor does it have media queries: no query matches, as for a visitor with no preferences.
window.matchMedia = ((query: string) => ({ matches: false, media: query })) as unknown as typeof window.matchMedia

// Nor can it see what is in view. Browser tests cover what depends on it.
window.IntersectionObserver = class {
  observe = vi.fn<() => void>()
  disconnect = vi.fn<() => void>()
} as unknown as typeof IntersectionObserver

afterEach(() => {
  cleanup()
})
