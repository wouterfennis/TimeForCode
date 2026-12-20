import type { ProjectSummary } from '@/features/projects/projects'

/** A project's GitHub stars; none when the API does not know them. */
const starsOf = (project: ProjectSummary) => Number(project.stargazersCount ?? 0)

/** The `count` projects with the most GitHub stars, most first; projects without stars are not popular. */
export function popularProjects(projects: ProjectSummary[], count: number): ProjectSummary[] {
  return projects
    .filter((project) => starsOf(project) > 0)
    .toSorted((a, b) => starsOf(b) - starsOf(a))
    .slice(0, count)
}
