import axe from 'axe-core'
import { beforeAll, describe, expect, it } from 'vitest'
import tokens from '@/styles/tokens.css?raw'

/** The value of a design token, as the browser resolves it on `:root`. */
function token(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

/** The part of axe's colour helpers used here; axe ships them without types. */
type AxeColor = { parseString: (value: string) => void }
type AxeColorHelpers = { Color: new () => AxeColor; getContrast: (background: AxeColor, foreground: AxeColor) => number }

const { Color, getContrast } = (axe.commons as unknown as { color: AxeColorHelpers }).color

function parseColor(name: string) {
  const color = new Color()
  color.parseString(token(name))
  return color
}

/** WCAG contrast ratio between two colour tokens, calculated by axe. */
function contrast(foreground: string, background: string) {
  return getContrast(parseColor(background), parseColor(foreground))
}

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = tokens
  document.head.append(style)
})

const surfaces = ['--color-surface-sunken', '--color-bg', '--color-surface', '--color-surface-raised']
const textColors = ['--color-text', '--color-text-muted', '--color-primary', '--color-success', '--color-warning', '--color-danger']

describe('design tokens', () => {
  it('use the dark theme with the chosen primary colour by default', () => {
    expect(token('color-scheme')).toBe('dark')
    expect(token('--color-bg')).toBe('#0e1117')
    expect(token('--color-primary')).toBe('#66c0f4')
  })

  it.each(surfaces.flatMap((surface) => textColors.map((text) => [text, surface] as const)))('%s is readable as text on %s', (text, surface) => {
    expect(contrast(text, surface)).toBeGreaterThanOrEqual(4.5)
  })

  it('text on the primary colour is readable', () => {
    expect(contrast('--color-primary-contrast', '--color-primary')).toBeGreaterThanOrEqual(4.5)
  })

  it.each(surfaces)('the edge of a control stands out on %s', (surface) => {
    expect(contrast('--color-border-strong', surface)).toBeGreaterThanOrEqual(3)
  })

  it.each([
    ...['--space-1', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-7', '--space-8'],
    ...['--text-sm', '--text-md', '--text-lg', '--text-xl', '--text-2xl', '--text-3xl'],
    ...['--radius-control', '--radius-card', '--radius-pill'],
  ])('%s is a size in rem', (name) => {
    expect(token(name)).toMatch(/^[\d.]+rem$/)
  })
})
