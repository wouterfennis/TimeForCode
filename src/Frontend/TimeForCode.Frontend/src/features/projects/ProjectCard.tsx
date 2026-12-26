import type { CSSProperties, ReactNode } from 'react'
import { Facts } from '@/components/Facts'
import { ExternalLinkIcon } from '@/components/icons/ExternalLinkIcon'
import { StarIcon } from '@/components/icons/StarIcon'
import { messages } from '@/messages/en'
import { formatCount } from '@/utils/numbers'
import { languageColour } from './languageColours'
import styles from './ProjectCard.module.css'
import { ProjectImage } from './ProjectImage'
import type { ProjectSummary } from './projects'
import type { CardHeadingLevel, ImageLoading } from './projects.types'

interface ProjectCardProps {
  readonly project: ProjectSummary
  readonly imageLoading?: ImageLoading
  readonly headingLevel?: CardHeadingLevel
  /** Called when the pointer or the keyboard focus reaches the card. */
  readonly onAttention?: () => void
  readonly children?: ReactNode
}

/** A project at a glance. Its only link covers the whole card and leads to GitHub until the detail page exists (#215). */
export const ProjectCard = ({ project, imageLoading = 'lazy', headingLevel = 3, onAttention, children }: ProjectCardProps) => {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <article className={styles.card} style={{ '--language-colour': languageColour(project.language) } as CSSProperties}>
      <div className={styles.media}>
        <ProjectImage project={project} loading={imageLoading} />
      </div>
      <div className={styles.body}>
        <Heading className={styles.name}>
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
            onPointerEnter={onAttention}
            onFocus={onAttention}
          >
            {project.fullName}{' '}
            <span className="visually-hidden">{messages.opensInNewTab}</span>
          </a>
          <ExternalLinkIcon />
        </Heading>
        <p className={styles.description}>{project.description}</p>
        <div className={styles.facts}>
          <Facts label={messages.projects.facts}>
            {Boolean(project.language) && <li className={styles.language}>{project.language}</li>}
            <li>
              <StarIcon />
              {messages.projects.stars(formatCount(project.stargazersCount))}
            </li>
            <li>{messages.projects.openIssues(formatCount(project.openIssuesCount))}</li>
          </Facts>
        </div>
        {children}
      </div>
    </article>
  )
}
