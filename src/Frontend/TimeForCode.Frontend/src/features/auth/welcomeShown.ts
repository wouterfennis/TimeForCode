/** Remembers for this browser tab that the welcome was shown: the session calls a user new for several minutes. */
const shownKey = 'welcome-shown'

export const wasWelcomeShown = () => {
  try {
    return sessionStorage.getItem(shownKey) !== null
  } catch {
    return false
  }
}

export const rememberWelcomeShown = () => {
  try {
    sessionStorage.setItem(shownKey, 'true')
  } catch {
    // Storage is blocked: the welcome can then show again after a reload.
  }
}
