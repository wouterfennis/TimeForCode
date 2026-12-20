import { getRouteApi } from '@tanstack/react-router'
import { Hero } from './Hero'

const route = getRouteApi('/')

export function HomePage() {
  const { featured } = route.useLoaderData()

  return <Hero featured={featured} />
}
