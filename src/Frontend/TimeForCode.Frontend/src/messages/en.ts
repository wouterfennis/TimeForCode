/** All user-facing strings live here, so translations can be added later without touching components. */
export const messages = {
  title: 'TimeForCode',
  pageTitle: (page: string) => `${page} – TimeForCode`,
  pageLoading: 'Loading the page…',
  dismiss: 'Dismiss',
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
    greeting: (name: string) => `Hello, ${name}`,
    welcome: 'Welcome to TimeForCode! Your account is ready.',
    howItWorks: {
      title: 'How it works',
      steps: [
        { name: 'Find', text: 'Browse open source projects that can use a hand.' },
        { name: 'Pledge', text: 'Pledge developer hours to a project, as an organization or on your own. No money changes hands.' },
        { name: 'Track', text: 'Log the hours as you work, so everyone can see how far the pledge has come.' },
      ],
    },
    impact: {
      title: 'Our impact so far',
      hours: (count: number) => (count === 1 ? 'hour logged' : 'hours logged'),
      organizations: (count: number) => (count === 1 ? 'organization supported' : 'organizations supported'),
    },
  },
  session: {
    loading: 'Checking your sign-in…',
    error: 'Your sign-in could not be checked. Try again later.',
    signIn: 'Sign in',
    account: 'Account',
    signOut: 'Sign out',
    signOutFailed: 'You could not be signed out. Try again.',
    signedInAs: (name: string) => `Signed in as ${name}`,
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
