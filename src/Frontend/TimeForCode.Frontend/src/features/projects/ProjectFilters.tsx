import type { Ref } from 'react'
import { SearchField } from '@/components/SearchField'
import { Select } from '@/components/Select'
import { messages } from '@/messages/en'
import { PageSizeSelect } from './PageSizeSelect'
import { projectsSettings } from './projects.settings'
import styles from './ProjectFilters.module.css'
import type { PageSize } from './projects.types'
import type { ProjectsSearch } from './projectsSearch'

interface ProjectFiltersProps {
  readonly search: ProjectsSearch
  /** What is in the search field, which may not have been searched for yet. */
  readonly text: string
  readonly searchFieldRef: Ref<HTMLInputElement>
  readonly onText: (text: string) => void
  readonly onLanguage: (language: string) => void
  readonly onPageSize: (pageSize: PageSize) => void
}

const languageOptions = [
  { value: '', label: messages.projects.anyLanguage },
  ...projectsSettings.languages.map((language) => ({ value: language, label: language })),
]

/** Above the results, so they stay in place while the results change. */
export const ProjectFilters = ({ search, text, searchFieldRef, onText, onLanguage, onPageSize }: ProjectFiltersProps) => {
  return (
    <div className={styles.filters}>
      <SearchField ref={searchFieldRef} label={messages.projects.search} value={text} onChange={onText} />
      <Select label={messages.projects.language} value={search.language} options={languageOptions} onChange={onLanguage} />
      <PageSizeSelect value={search.pageSize} onChange={onPageSize} />
    </div>
  )
}
