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
import { round, scores, timings } from './benchmark-metrics.mjs'

/** Gzipped size per size-limit entry, in bytes. */
const sizes = JSON.parse(readFileSync(0, 'utf8'))
/** One Lighthouse run per page: the one Lighthouse CI picked as representative of its runs. */
const runs = JSON.parse(readFileSync('.lighthouseci/ci/manifest.json', 'utf8')).filter(
  (run) => run.isRepresentativeRun,
)

/** Sizes in kB, lower is better. */
const bundleSize = sizes.map((entry) => ({
  name: entry.name,
  unit: 'kB',
  value: round(entry.size / 1000, 2),
}))

/** Timings and layout shift per page, lower is better. */
const lighthouseTimings = runs.flatMap((run) => {
  const { audits } = JSON.parse(readFileSync(run.jsonPath, 'utf8'))
  const page = new URL(run.url).pathname
  return timings.map(({ audit, label, unit, decimals }) => ({
    name: `${page} ${label}`,
    unit,
    value: round(audits[audit].numericValue, decimals),
  }))
})

/** Category scores per page (0–100), higher is better. */
const lighthouseScores = runs.flatMap((run) => {
  const page = new URL(run.url).pathname
  return scores.map((category) => ({
    name: `${page} ${category}`,
    unit: 'score',
    value: round(run.summary[category] * 100, 0),
  }))
})

mkdirSync('.benchmark', { recursive: true })
writeFileSync('.benchmark/bundle-size.json', JSON.stringify(bundleSize, null, 2))
writeFileSync('.benchmark/lighthouse-timings.json', JSON.stringify(lighthouseTimings, null, 2))
writeFileSync('.benchmark/lighthouse-scores.json', JSON.stringify(lighthouseScores, null, 2))

