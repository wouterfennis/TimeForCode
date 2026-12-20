/** Remembers for this browser tab that the welcome was shown: the session calls a user new for several minutes. */
const shownKey = 'welcome-shown'

/** Whether this tab showed the welcome before; not, when the browser blocks storage. */
export function wasWelcomeShown() {
  try {
    return sessionStorage.getItem(shownKey) !== null
  } catch {
    return false
  }
}

/** Remembers that this tab showed the welcome, if the browser allows it. */
export function rememberWelcomeShown() {
  try {
    sessionStorage.setItem(shownKey, 'true')
  } catch {
    // Storage is blocked: the welcome can then show again after a reload.
  }
}
