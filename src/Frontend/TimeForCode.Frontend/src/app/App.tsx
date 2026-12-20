import { RouterProvider } from '@tanstack/react-router'
import { createAppRouter } from './router'

/** The one router of the app, created once when the module loads. */
const router = createAppRouter()

/** The app: the router renders the shell and the page for the current address. */
export const App = () => {
  return <RouterProvider router={router} />
}
