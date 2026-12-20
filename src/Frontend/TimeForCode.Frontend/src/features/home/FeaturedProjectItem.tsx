import { Suspense } from 'react'
import { ProjectCard } from '@/features/projects/ProjectCard'
import { ProjectImpactFacts } from '@/features/projects/ProjectImpactFacts'
import styles from './FeaturedProjectItem.module.css'
import type { FeaturedProject } from './homeData'

/** One featured project; the time it has received appears when it has loaded. */
export function FeaturedProjectItem({ project, impact, onAttention }: Readonly<FeaturedProject & { onAttention: () => void }>) {
  return (
    <li>
      <ProjectCard project={project} imageLoading="eager" onAttention={onAttention}>
        <div className={styles.impact}>
          <Suspense>
            <ProjectImpactFacts impact={impact} />
          </Suspense>
        </div>
      </ProjectCard>
    </li>
  )
}
