export const appSettings = {
  /** A page that arrives sooner shows no loading indicator at all; `--delay-spinner` in tokens.css is the same wait for index.html. */
  spinnerDelayMs: 500,
  /** How long the old page takes to fade out before a slow one; the same as `--motion-spinner-fade` in tokens.css. */
  pageFadeOutMs: 300,
} as const
