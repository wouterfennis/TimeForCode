import { afterEach, describe, expect, it } from 'vitest'
import { projectsSettings } from './projects.settings'
import { type ProjectsSearch, type ProjectsSearchInput, rememberPageSize, stripProjectsDefaults, validateProjectsSearch } from './projectsSearch'

/** An address can hold any value, not only the typed ones. */
const validate = (search: Record<string, unknown>) => validateProjectsSearch(search as ProjectsSearchInput)

afterEach(() => {
  localStorage.clear()
})

describe('validateProjectsSearch', () => {
  it('starts at the first page with the default page size and no search or language', () => {
    expect(validate({})).toEqual({ page: 1, pageSize: 12, q: '', language: '' })
  })

  it('keeps a page, page size, search text and language from the address', () => {
    expect(validate({ page: 3, pageSize: 48, q: 'runtime', language: 'C#' })).toEqual({ page: 3, pageSize: 48, q: 'runtime', language: 'C#' })
  })

  it.each([0, -2, 1.5, 'two', projectsSettings.maxPage + 1])('starts at the first page for the page %s', (page) => {
    expect(validate({ page }).page).toBe(1)
  })

  it.each([7, 100, 'large'])('shows the default page size for the page size %s', (pageSize) => {
    expect(validate({ pageSize }).pageSize).toBe(12)
  })

  it('ignores a language that is not one of the choices', () => {
    expect(validate({ language: 'COBOL' }).language).toBe('')
  })

  it('trims the search text and cuts it to the length the API accepts', () => {
    expect(validate({ q: '  runtime  ' }).q).toBe('runtime')
    expect(validate({ q: 'x'.repeat(projectsSettings.maxSearchLength + 5) }).q).toHaveLength(projectsSettings.maxSearchLength)
  })

  it('keeps a search text that the address reads as a number or as true or false', () => {
    expect(validate({ q: 2024 }).q).toBe('2024')
    expect(validate({ q: true }).q).toBe('true')
  })

  it('uses the page size the visitor chose on an earlier visit when the address has none', () => {
    rememberPageSize(24)

    expect(validate({}).pageSize).toBe(24)
  })

  it('prefers the page size in the address over the remembered one', () => {
    rememberPageSize(24)

    expect(validate({ pageSize: 48 }).pageSize).toBe(48)
  })

  it('ignores a remembered page size that is not one of the choices', () => {
    localStorage.setItem(projectsSettings.pageSizeStorageKey, '7')

    expect(validate({}).pageSize).toBe(12)
  })
})

describe('stripProjectsDefaults', () => {
  const strip = (search: Partial<ProjectsSearch>) => stripProjectsDefaults({ search: search as ProjectsSearch, next: (next) => next })

  it('leaves a plain link to the list without parameters', () => {
    expect(strip({})).toEqual({})
    expect(strip({ page: 1, pageSize: 12, q: '', language: '' })).toEqual({})
  })

  it('keeps the page size once a page or filter is named, so the link shows the same results anywhere', () => {
    expect(strip({ page: 3, pageSize: 12, q: '', language: '' })).toEqual({ page: 3, pageSize: 12 })
    expect(strip({ page: 1, pageSize: 12, q: 'go', language: '' })).toEqual({ q: 'go', pageSize: 12 })
  })

  it('keeps a page size that is not the default on its own', () => {
    expect(strip({ page: 1, pageSize: 48, q: '', language: '' })).toEqual({ pageSize: 48 })
  })
})
