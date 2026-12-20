import { authSettings } from './auth.settings'

/** Remembers for this browser tab that the welcome was shown: the session calls a user new for several minutes. */
export const wasWelcomeShown = () => {
  try {
    return sessionStorage.getItem(authSettings.welcomeShownKey) !== null
  } catch {
    return false
  }
}

export const rememberWelcomeShown = () => {
  try {
    sessionStorage.setItem(authSettings.welcomeShownKey, 'true')
  } catch {
    // Storage is blocked: the welcome can then show again after a reload.
  }
}
