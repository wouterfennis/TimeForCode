import { getRouteApi } from '@tanstack/react-router'
import { Hero } from './Hero'

/** The route this page belongs to, for its typed loader data. */
const route = getRouteApi('/')

/** The home page: what the platform is for, and a few projects to start with. */
export function HomePage() {
  const { featured } = route.useLoaderData()

  return <Hero featured={featured} />
}
