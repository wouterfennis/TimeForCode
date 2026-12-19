import { Suspense, useState } from 'react'
import { PrimaryPageLink } from '@/components/Button'
import { Page } from '@/components/Page'
import { messages } from '@/messages/en'
import { FeaturedProjects } from './FeaturedProjects'
import { FeaturedProjectsSkeleton } from './FeaturedProjectsSkeleton'
import { Greeting } from './Greeting'
import styles from './Hero.module.css'
import type { FeaturedProject } from './homeData'
import { Spotlight } from './Spotlight'

/** The top of the home page: what the platform is for and the featured projects, in front of the spotlight. */
export function Hero({ featured }: Readonly<{ featured: Promise<FeaturedProject[]> }>) {
  const [current, setCurrent] = useState(0)

  return (
    <div className={styles.hero}>
      <Suspense>
        <Spotlight featured={featured} current={current} />
      </Suspense>
      <div className={styles.content}>
        <Greeting />
        <Page heading={messages.home.heading}>
          <p className={styles.lead}>{messages.home.intro}</p>
          <PrimaryPageLink to="/projects">{messages.home.browse}</PrimaryPageLink>
          <Suspense fallback={<FeaturedProjectsSkeleton />}>
            <FeaturedProjects featured={featured} onAttention={setCurrent} />
          </Suspense>
        </Page>
      </div>
    </div>
  )
}
