import { Suspense } from 'react'
import { ProjectCard } from '@/features/projects/ProjectCard'
import { ProjectImpactFacts } from '@/features/projects/ProjectImpactFacts'
import styles from './FeaturedProjectItem.module.css'
import type { FeaturedProject } from './homeData'

interface FeaturedProjectItemProps extends FeaturedProject {
  readonly onAttention: () => void
}

export const FeaturedProjectItem = ({ project, impact, onAttention }: FeaturedProjectItemProps) => {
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
