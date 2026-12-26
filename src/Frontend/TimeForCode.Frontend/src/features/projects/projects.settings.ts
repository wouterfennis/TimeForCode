export const projectsSettings = {
  /** The BFF's Content-Security-Policy must allow this address. */
  imageBaseUrl: 'https://opengraph.githubassets.com/1',
  /** Whole rows in a grid of one to four columns. */
  pageSizes: [12, 24, 48],
  defaultPageSize: 12,
  /** The first row at the widest layout: its images are in view at once, so they do not wait to be near. */
  eagerImageCount: 4,
  pageSizeStorageKey: 'timeforcode.projects.pageSize',
  /** The Donation API's limits (`ApiConstraints`). */
  maxPage: 10_000,
  maxSearchLength: 100,
  searchDelayMs: 300,
  /** How long the current cards take to fade out before another page; the same as `--motion-cards-out` in tokens.css. */
  cardsFadeOutMs: 150,
  /**
   * The language filter's choices. The API matches GitHub's exact name, and has no list of the languages in use, so a
   * language without projects shows the empty state.
   */
  languages: ['C', 'C#', 'C++', 'Dart', 'Go', 'Java', 'JavaScript', 'Kotlin', 'PHP', 'Python', 'Ruby', 'Rust', 'Swift', 'TypeScript'],
} as const
