import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axeViolations } from '../../../tests/axe'
import { ProjectCard } from './ProjectCard'

const project = {
  id: '1',
  name: 'widgets',
  fullName: 'acme/widgets',
  description: 'Widgets for everyone',
  githubUrl: 'https://github.com/acme/widgets',
  language: 'TypeScript',
  stargazersCount: 51000,
  openIssuesCount: 230,
  ownerLogin: 'acme',
  ownerAvatarUrl: 'https://avatars.githubusercontent.com/u/1',
}

const projectImage = 'https://opengraph.githubassets.com/1/acme/widgets'

type ProjectChanges = Partial<Record<keyof typeof project, unknown>>

const renderCard = (changes: ProjectChanges = {}) => {
  return render(<ProjectCard project={{ ...project, ...changes } as typeof project} />)
}

/** The card's image; it is decorative, so it has no role or name to find it by. */
const image = (container: HTMLElement) => container.querySelector('img')

const placeholder = (container: HTMLElement) => container.querySelector('[data-placeholder]')

describe('ProjectCard', () => {
  it('The user sees the key facts of a project', () => {
    const { container } = renderCard()

    expect(image(container)).toHaveAttribute('src', projectImage)
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('acme/widgets')
    expect(screen.getByText('Widgets for everyone')).toBeInTheDocument()
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
    expect(screen.getByText('51K stars')).toBeInTheDocument()
    expect(screen.getByText('230 open issues')).toBeInTheDocument()
  })

  it('names the project in a heading of the level its page needs', () => {
    render(<ProjectCard project={project} headingLevel={2} />)

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('acme/widgets')
  })

  it('The user opens a project from its card', () => {
    renderCard()

    const link = screen.getByRole('link')
    expect(link).toHaveAccessibleName('acme/widgets (opens in a new tab)')
    expect(link).toHaveAttribute('href', 'https://github.com/acme/widgets')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('keeps the room of a missing description empty and leaves out a missing language', () => {
    const { container } = renderCard({ description: null, language: null })

    expect(container.querySelector('p')).toBeEmptyDOMElement()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('falls back to the owner avatar and then to a placeholder when an image cannot be loaded', () => {
    const { container } = renderCard()

    fireEvent.error(image(container)!)
    expect(image(container)).toHaveAttribute('src', project.ownerAvatarUrl)

    fireEvent.error(image(container)!)
    expect(image(container)).toBeNull()
    expect(placeholder(container)).toBeInTheDocument()
  })

  it('goes straight to the placeholder when the owner has no avatar', () => {
    const { container } = renderCard({ ownerAvatarUrl: null })

    fireEvent.error(image(container)!)

    expect(image(container)).toBeNull()
    expect(placeholder(container)).toBeInTheDocument()
  })

  it('keeps the image decorative, reserves its space and loads it lazily unless told otherwise', () => {
    const { container } = renderCard()
    expect(image(container)).toHaveAttribute('alt', '')
    expect(image(container)).toHaveAttribute('width', '1200')
    expect(image(container)).toHaveAttribute('height', '600')
    expect(image(container)).toHaveAttribute('loading', 'lazy')

    const eager = render(<ProjectCard project={project} imageLoading="eager" />)
    expect(image(eager.container)).toHaveAttribute('loading', 'eager')
  })

  it.each([
    ['TypeScript', '#3178c6'],
    ['A language nobody knows', ''],
    [null, ''],
  ])('tints the card in the GitHub colour of its language (%s)', (language, colour) => {
    renderCard({ language })

    expect(screen.getByRole('article').style.getPropertyValue('--language-colour')).toBe(colour)
  })

  it('has no automated accessibility violations', async () => {
    const { container } = render(
      <section>
        <h1>Page</h1>
        <h2>Projects</h2>
        <ProjectCard project={project} />
      </section>,
    )

    expect(await axeViolations(container)).toEqual([])
  })
})
