import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { createRoutes } from '@/app/routes'

/** Renders the whole app, shell included, at the given address. */
export function renderRoute(path: string) {
  const router = createMemoryRouter(createRoutes(), { initialEntries: [path] })
  return { router, ...render(<RouterProvider router={router} />) }
}
