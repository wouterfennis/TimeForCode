/**
 * Turns the measurements of one build into the input of github-action-benchmark
 * (https://github.com/benchmark-action/github-action-benchmark), which keeps their history
 * and draws a chart per number.
 *
 * Reads `size-limit --json` from stdin and the Lighthouse runs from .lighthouseci/ci;
 * writes three files to .benchmark/: bundle sizes and Lighthouse timings (lower is better)
 * and Lighthouse category scores (higher is better).
 *
 * Usage: size-limit --json | node scripts/benchmark-data.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const sizes = JSON.parse(readFileSync(0, 'utf8'))
const runs = JSON.parse(readFileSync('.lighthouseci/ci/manifest.json', 'utf8')).filter(
  (run) => run.isRepresentativeRun,
)

const bundleSize = sizes.map((entry) => ({
  name: entry.name,
  unit: 'kB',
  value: round(entry.size / 1000, 2),
}))

const timings = runs.flatMap((run) => {
  const { audits } = JSON.parse(readFileSync(run.jsonPath, 'utf8'))
  const page = new URL(run.url).pathname
  return [
    { name: `${page} largest contentful paint`, unit: 'ms', value: round(audits['largest-contentful-paint'].numericValue, 0) },
    { name: `${page} total blocking time`, unit: 'ms', value: round(audits['total-blocking-time'].numericValue, 0) },
    { name: `${page} cumulative layout shift`, unit: '', value: round(audits['cumulative-layout-shift'].numericValue, 3) },
  ]
})

const scores = runs.flatMap((run) => {
  const page = new URL(run.url).pathname
  return ['performance', 'accessibility', 'best-practices'].map((category) => ({
    name: `${page} ${category}`,
    unit: 'score',
    value: round(run.summary[category] * 100, 0),
  }))
})

mkdirSync('.benchmark', { recursive: true })
writeFileSync('.benchmark/bundle-size.json', JSON.stringify(bundleSize, null, 2))
writeFileSync('.benchmark/lighthouse-timings.json', JSON.stringify(timings, null, 2))
writeFileSync('.benchmark/lighthouse-scores.json', JSON.stringify(scores, null, 2))

/** Rounds to a fixed number of decimals, so the chart shows readable numbers. */
function round(value, decimals) {
  return Number(value.toFixed(decimals))
}
