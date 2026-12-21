import { Suspense, useState } from 'react'
import { PageLink } from '@/components/Button'
import { Page } from '@/components/Page'
import { Section } from '@/components/Section'
import { ProjectGridSkeleton } from '@/features/projects/ProjectGridSkeleton'
import { messages } from '@/messages/en'
import { FeaturedProjects } from './FeaturedProjects'
import { Greeting } from './Greeting'
import styles from './Hero.module.css'
import { homeSettings } from './home.settings'
import type { FeaturedProject } from './homeData'
import { Spotlight } from './Spotlight'

interface HeroProps {
  readonly featured: Promise<FeaturedProject[]>
}

export const Hero = ({ featured }: HeroProps) => {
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
          <PageLink variant="primary" to="/projects">{messages.browseProjects}</PageLink>
          <Suspense
            fallback={
              <Section title={messages.home.featured}>
                <output className="visually-hidden">{messages.projects.loading}</output>
                <ProjectGridSkeleton count={homeSettings.featuredCount} />
              </Section>
            }
          >
            <FeaturedProjects featured={featured} onAttention={setCurrent} />
          </Suspense>
        </Page>
      </div>
    </div>
  )
}
