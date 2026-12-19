/**
 * The Lighthouse numbers the performance history charts. Shared by benchmark-data.mjs (the measurements)
 * and benchmark-budgets.mjs (the lines for their budgets), so both use the same chart names.
 */

/** Timings and layout shift, lower is better: Lighthouse audit id, chart name, unit, decimals. */
export const timings = [
  { audit: 'largest-contentful-paint', label: 'largest contentful paint', unit: 'ms', decimals: 0 },
  { audit: 'total-blocking-time', label: 'total blocking time', unit: 'ms', decimals: 0 },
  { audit: 'cumulative-layout-shift', label: 'cumulative layout shift', unit: '', decimals: 3 },
]

/** Lighthouse categories, higher is better, charted as 0–100. */
export const scores = ['performance', 'accessibility', 'best-practices']

/** Rounds to a fixed number of decimals, so the charts show readable numbers. */
export function round(value, decimals) {
  return Number(value.toFixed(decimals))
}
