import { createRootRoute, createRoute, createRouter, type RouterHistory, stripSearchParams } from '@tanstack/react-router'
import { loadHome, shouldReloadHome } from '@/features/home/homeData'
import { HomePage } from '@/features/home/HomePage'
import { loadProjects } from '@/features/projects/projects'
import { defaultProjectsSearch, validateProjectsSearch } from '@/features/projects/projectsSearch'
import { appSettings } from './app.settings'
import { AppShell } from './AppShell'
import { ErrorPage } from './ErrorPage'
import { NotFoundPage } from './NotFoundPage'
import { pageTransition } from './pageTransition'
import { ShellErrorPage } from './ShellErrorPage'

/** Every page renders inside the app shell. */
const rootRoute = createRootRoute({ component: AppShell, errorComponent: ShellErrorPage })

/** Home is part of the first load, so it is not lazy. */
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  loader: loadHome,
  // A visitor who returns sees the same projects at once; they never change or disappear while the visitor looks at them.
  staleTime: Infinity,
  shouldReload: shouldReloadHome,
  component: HomePage,
})

/**
 * Home is part of the first download. Every other page is its own chunk (`lazy`); its loader stays in the first
 * download, so the code and the data of a page are fetched at the same time.
 */
const projectsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects',
  validateSearch: validateProjectsSearch,
  search: { middlewares: [stripSearchParams(defaultProjectsSearch)] },
  loaderDeps: ({ search }) => search,
  loader: ({ deps, abortController }) => loadProjects(deps, abortController.signal),
}).lazy(async () => (await import('@/features/projects/projectsRoute.lazy')).Route)

/** All routes of the app. */
const routeTree = rootRoute.addChildren([homeRoute, projectsRoute])

/** The app's router. Tests pass a memory history; the app uses the browser's. */
export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routeTree,
    history,
    scrollRestoration: true,
    defaultViewTransition: { types: pageTransition },
    // A slow page empties the main area only once the old page has faded out; the shell's PageSpinner shows meanwhile.
    defaultPendingComponent: () => null,
    defaultPendingMs: appSettings.spinnerDelayMs + appSettings.pageFadeOutMs,
    defaultNotFoundComponent: NotFoundPage,
    defaultErrorComponent: ErrorPage,
  })
}

declare module '@tanstack/react-router' {
  /** Makes every link, route id and search parameter in the app type-checked against this route tree. */
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
