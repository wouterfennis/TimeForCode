/** All user-facing strings live here, so translations can be added later without touching components. */
export const messages = {
  title: 'TimeForCode',
  pageTitle: (page: string) => `${page} – TimeForCode`,
  pageLoading: 'Loading the page…',
  opensInNewTab: '(opens in a new tab)',
  navigation: {
    label: 'Primary',
    menu: 'Menu',
    skipToContent: 'Skip to content',
  },
  footer: {
    sourceCode: 'Source code on GitHub',
  },
  home: {
    heading: 'Donate developer time to open source',
    intro: 'Find a project worth supporting and help it with your time.',
    browse: 'Browse projects',
    featured: 'Featured projects',
    recent: 'Recently added',
    popular: 'Popular on GitHub',
  },
  session: {
    loading: 'Checking your sign-in…',
    error: 'Your sign-in could not be checked. Try again later.',
    signIn: 'Sign in',
    account: 'Account',
    signOut: 'Sign out',
    signOutFailed: 'You could not be signed out. Try again.',
    signedInAs: (name: string) => `Signed in as ${name}`,
    welcome: 'Welcome! Your profile has been created.',
  },
  projects: {
    previousIn: (title: string) => `Previous in ${title}`,
    nextIn: (title: string) => `Next in ${title}`,
    title: 'Projects',
    loading: 'Loading projects…',
    empty: 'There are no active projects yet.',
    error: 'The projects could not be loaded. Try again later.',
    // The API returns one page (20 by default); paging controls come later.
    partial: (shown: number, total: number) => `Showing ${shown} of ${total} active projects.`,
    facts: 'Repository facts',
    stars: (count: string) => `${count} ${count === '1' ? 'star' : 'stars'}`,
    openIssues: (count: string) => `${count} open ${count === '1' ? 'issue' : 'issues'}`,
    impact: 'Time received',
    hoursLogged: (hours: number) => `${hours} ${hours === 1 ? 'hour' : 'hours'} logged`,
    progress: (percentage: number) => `${percentage}% of pledged time`,
  },
} as const
