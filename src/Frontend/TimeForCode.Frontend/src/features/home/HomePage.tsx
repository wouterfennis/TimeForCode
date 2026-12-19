import { getRouteApi } from '@tanstack/react-router'
import { Suspense } from 'react'
import { Hero } from './Hero'
import { HowItWorks } from './HowItWorks'
import { PlatformImpact } from './PlatformImpact'
import { WelcomeMessage } from './WelcomeMessage'

/** The route this page belongs to, for its typed loader data. */
const route = getRouteApi('/')

/** The home page: what the platform is for, a few projects to start with, how it works and what it has achieved. */
export function HomePage() {
  const { featured, totals } = route.useLoaderData()

  return (
    <>
      <Hero featured={featured} />
      <HowItWorks />
      {/* Last, so nothing but the footer moves when the totals arrive. */}
      <Suspense>
        <PlatformImpact totals={totals} />
      </Suspense>
      <WelcomeMessage />
    </>
  )
}
