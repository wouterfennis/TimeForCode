/** A page to link to, or a gap that stands for two or more pages in between. */
export type PageNumber = number | 'gap'

/** At least one page, so an empty list still has a first page. */
export const pageCount = (total: number, pageSize: number) => Math.max(1, Math.ceil(total / pageSize))

/** The first and last page, and the pages next to the current one; a gap of a single page shows that page instead. */
export const pageNumbers = (current: number, count: number): PageNumber[] => {
  const shown = [...new Set([1, current - 1, current, current + 1, count])].filter((page) => page >= 1 && page <= count).sort((a, b) => a - b)
  const numbers: PageNumber[] = []
  let previous = 0
  for (const page of shown) {
    if (page - previous === 2) numbers.push(previous + 1)
    if (page - previous > 2) numbers.push('gap')
    numbers.push(page)
    previous = page
  }
  return numbers
}
