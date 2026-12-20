import { getRouteApi } from '@tanstack/react-router'
import { Suspense } from 'react'
import { ProjectRow } from '@/features/projects/ProjectRow'
import { ProjectRowSkeleton } from '@/features/projects/ProjectRowSkeleton'
import { messages } from '@/messages/en'
import { Hero } from './Hero'

/** The route this page belongs to, for its typed loader data. */
const route = getRouteApi('/')

/** The home page: what the platform is for, then rows of projects. */
export function HomePage() {
  const { featured, recent, popular } = route.useLoaderData()

  return (
    <>
      <Hero featured={featured} />
      <Suspense fallback={<ProjectRowSkeleton title={messages.home.recent} />}>
        <ProjectRow title={messages.home.recent} projects={recent} />
      </Suspense>
      {/* No placeholder: a small platform has no second row, and only what is below moves. */}
      <Suspense>
        <ProjectRow title={messages.home.popular} projects={popular} />
      </Suspense>
    </>
  )
}
