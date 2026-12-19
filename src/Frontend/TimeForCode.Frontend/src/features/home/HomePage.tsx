import { getRouteApi } from '@tanstack/react-router'
import { Suspense } from 'react'
import { ProjectRow } from '@/features/projects/ProjectRow'
import { ProjectRowSkeleton } from '@/features/projects/ProjectRowSkeleton'
import { messages } from '@/messages/en'
import { Hero } from './Hero'
import { HowItWorks } from './HowItWorks'
import { PlatformImpact } from './PlatformImpact'
import { WelcomeMessage } from './WelcomeMessage'

/** The route this page belongs to, for its typed loader data. */
const route = getRouteApi('/')

/** The home page: what the platform is for, then rows of projects in turn with how it works and what it has achieved. */
export function HomePage() {
  const { featured, recent, popular, totals } = route.useLoaderData()

  return (
    <>
      <Hero featured={featured} />
      <Suspense fallback={<ProjectRowSkeleton title={messages.home.recent} />}>
        <ProjectRow title={messages.home.recent} projects={recent} />
      </Suspense>
      <HowItWorks />
      {/* No placeholder: a small platform has no second row, and only what is below moves. */}
      <Suspense>
        <ProjectRow title={messages.home.popular} projects={popular} />
      </Suspense>
      <Suspense>
        <PlatformImpact totals={totals} />
      </Suspense>
      <WelcomeMessage />
    </>
  )
}
