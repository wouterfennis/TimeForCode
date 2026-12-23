import { getRouteApi } from '@tanstack/react-router'
import { Hero } from './Hero'

const route = getRouteApi('/')

export const HomePage = () => {
  const { featured } = route.useLoaderData()

  return <Hero featured={featured} />
}
