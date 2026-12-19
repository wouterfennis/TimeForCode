import { createLazyRoute } from '@tanstack/react-router'
import { ProjectsPage } from './ProjectsPage'

/** The part of the `/projects` route that loads on demand: the page itself. */
export const Route = createLazyRoute('/projects')({ component: ProjectsPage })
