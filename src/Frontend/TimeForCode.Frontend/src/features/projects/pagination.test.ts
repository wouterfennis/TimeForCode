import { describe, expect, it } from 'vitest'
import { pageCount, pageNumbers } from './pagination'

describe('pageCount', () => {
  it.each([
    [0, 12, 1],
    [12, 12, 1],
    [13, 12, 2],
    [30, 12, 3],
    [30, 48, 1],
  ])('makes %i projects at %i per page into %i pages', (total, pageSize, expected) => {
    expect(pageCount(total, pageSize)).toBe(expected)
  })
})

describe('pageNumbers', () => {
  it.each([
    [1, 1, [1]],
    [3, 5, [1, 2, 3, 4, 5]],
    [1, 10, [1, 2, 'gap', 10]],
    [4, 10, [1, 2, 3, 4, 5, 'gap', 10]],
    [5, 10, [1, 'gap', 4, 5, 6, 'gap', 10]],
    [10, 10, [1, 'gap', 9, 10]],
  ])('on page %i of %i shows %j', (current, count, expected) => {
    expect(pageNumbers(current, count)).toEqual(expected)
  })
})
