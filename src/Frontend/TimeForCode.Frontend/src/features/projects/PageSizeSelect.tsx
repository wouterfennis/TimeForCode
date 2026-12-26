import { Select } from '@/components/Select'
import { messages } from '@/messages/en'
import { projectsSettings } from './projects.settings'
import type { PageSize } from './projects.types'

interface PageSizeSelectProps {
  readonly value: PageSize
  readonly onChange: (pageSize: PageSize) => void
}

const options = projectsSettings.pageSizes.map((size) => ({ value: String(size), label: String(size) }))

export const PageSizeSelect = ({ value, onChange }: PageSizeSelectProps) => {
  return <Select label={messages.projects.perPage} value={String(value)} options={options} onChange={(size) => onChange(Number(size) as PageSize)} />
}
