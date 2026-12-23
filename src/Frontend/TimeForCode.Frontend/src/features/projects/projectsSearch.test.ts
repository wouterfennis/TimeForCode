import { afterEach, describe, expect, it } from 'vitest'
import { projectsSettings } from './projects.settings'
import { rememberPageSize, validateProjectsSearch } from './projectsSearch'

afterEach(() => {
  localStorage.clear()
})

describe('validateProjectsSearch', () => {
  it('starts at the first page with the default page size and no search or language', () => {
    expect(validateProjectsSearch({})).toEqual({ page: 1, pageSize: 12, q: '', language: '' })
  })

  it('keeps a page, page size, search text and language from the address', () => {
    expect(validateProjectsSearch({ page: 3, pageSize: 48, q: 'runtime', language: 'C#' })).toEqual({ page: 3, pageSize: 48, q: 'runtime', language: 'C#' })
  })

  it.each([0, -2, 1.5, 'two', projectsSettings.maxPage + 1])('starts at the first page for the page %s', (page) => {
    expect(validateProjectsSearch({ page }).page).toBe(1)
  })

  it.each([7, 100, 'large'])('shows the default page size for the page size %s', (pageSize) => {
    expect(validateProjectsSearch({ pageSize }).pageSize).toBe(12)
  })

  it('ignores a language that is not one of the choices', () => {
    expect(validateProjectsSearch({ language: 'COBOL' }).language).toBe('')
  })

  it('trims the search text and cuts it to the length the API accepts', () => {
    expect(validateProjectsSearch({ q: '  runtime  ' }).q).toBe('runtime')
    expect(validateProjectsSearch({ q: 'x'.repeat(projectsSettings.maxSearchLength + 5) }).q).toHaveLength(projectsSettings.maxSearchLength)
  })

  it('uses the page size the visitor chose on an earlier visit when the address has none', () => {
    rememberPageSize(24)

    expect(validateProjectsSearch({}).pageSize).toBe(24)
  })

  it('prefers the page size in the address over the remembered one', () => {
    rememberPageSize(24)

    expect(validateProjectsSearch({ pageSize: 48 }).pageSize).toBe(48)
  })

  it('ignores a remembered page size that is not one of the choices', () => {
    localStorage.setItem(projectsSettings.pageSizeStorageKey, '7')

    expect(validateProjectsSearch({}).pageSize).toBe(12)
  })
})
