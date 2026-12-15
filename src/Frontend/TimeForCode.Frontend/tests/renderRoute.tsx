import { act, render } from '@testing-library/react'
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { createAppRouter } from '@/app/router'

/** Renders the whole app, shell included, at the given address, once that page has loaded. */
export async function renderRoute(path: string) {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [path] }))
  await router.load()
  // Awaited, so a page that waits for data while rendering (React's `use`) can finish inside the test.
  const result = await act(async () => render(<RouterProvider router={router} />))
  return { router, ...result }
}

/** Renders one component inside a router, for components that read the current address or render links. */
export function renderWithRouter(ui: ReactNode) {
  const router = createRouter({ routeTree: createRootRoute({ component: () => ui }), history: createMemoryHistory() })
  return render(<RouterProvider router={router} />)
}
