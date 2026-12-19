/** GitHub's colours for common languages (github-linguist). */
const languageColours = new Map([
  ['C', '#555555'],
  ['C#', '#178600'],
  ['C++', '#f34b7d'],
  ['CSS', '#663399'],
  ['Dart', '#00b4ab'],
  ['Elixir', '#6e4a7e'],
  ['Go', '#00add8'],
  ['HTML', '#e34c26'],
  ['Java', '#b07219'],
  ['JavaScript', '#f1e05a'],
  ['Kotlin', '#a97bff'],
  ['PHP', '#4f5d95'],
  ['PowerShell', '#012456'],
  ['Python', '#3572a5'],
  ['Ruby', '#701516'],
  ['Rust', '#dea584'],
  ['Shell', '#89e051'],
  ['Swift', '#f05138'],
  ['TypeScript', '#3178c6'],
  ['Vue', '#41b883'],
])

/** The GitHub colour of a language; undefined when there is no language or its colour is not listed. */
export function languageColour(language?: string | null): string | undefined {
  return language ? languageColours.get(language) : undefined
}
