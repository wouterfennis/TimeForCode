/** Short English notation: 51000 becomes 51K. */
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

/** A count in short notation; the API types allow numbers as text, and leave out a count of zero. */
export const formatCount = (count: number | string = 0): string => {
  return compact.format(Number(count))
}
