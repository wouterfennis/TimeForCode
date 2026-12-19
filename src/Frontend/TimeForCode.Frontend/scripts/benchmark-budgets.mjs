/**
 * Prints the budgets as a script for the performance history page (docs/performance/index.html),
 * which draws each one as a horizontal line: a limit on a lower-is-better chart, a goal on a
 * higher-is-better one. Read from the files that enforce them, so the lines never drift:
 * .size-limit.json (bundle sizes) and lighthouserc.json (Lighthouse).
 *
 * Keys are chart names; a Lighthouse budget is keyed by its metric alone, as it applies to every page.
 *
 * Usage: node scripts/benchmark-budgets.mjs > budgets.js
 */
import { readFileSync } from 'node:fs'
import { scores, timings } from './benchmark-metrics.mjs'

/** The size-limit entries; only those with a `limit` get a line. */
const sizeLimits = JSON.parse(readFileSync('.size-limit.json', 'utf8'))
/** The Lighthouse assertions that `npm run test:lighthouse` checks. */
const { assertions } = JSON.parse(readFileSync('lighthouserc.json', 'utf8')).ci.assert

/** Budget per chart name, filled below. */
const budgets = {}

for (const { name, limit } of sizeLimits) {
  if (limit) {
    budgets[name] = { kind: 'limit', value: kilobytes(limit) }
  }
}

for (const { audit, label } of timings) {
  const maximum = assertions[audit]?.[1].maxNumericValue
  if (maximum !== undefined) {
    budgets[label] = { kind: 'limit', value: maximum }
  }
}

for (const category of scores) {
  const minimum = assertions[`categories:${category}`]?.[1].minScore
  if (minimum !== undefined) {
    budgets[category] = { kind: 'goal', value: minimum * 100 }
  }
}

process.stdout.write(`window.BENCHMARK_BUDGETS = ${JSON.stringify(budgets, null, 2)}\n`)

/** A size-limit limit such as "100 kB" in kB, the unit the bundle charts use. */
function kilobytes(limit) {
  const [, value, unit] = /^([\d.]+)\s*(kB)$/.exec(limit) ?? []
  if (!unit) {
    throw new Error(`Write the size limit "${limit}" in kB, the unit of the charts`)
  }
  return Number(value)
}
