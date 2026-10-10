const STORAGE_KEY = "sobra.onboarding";
const EVENT = "sobra:onboarding:open";

/** First run on this device, or a fresh account that has not seen the tour yet. */
export function isOnboardingPending(user) {
  if (user && user.onboarding_completed) return false;
  try {
    return localStorage.getItem(STORAGE_KEY) !== "done";
  } catch (error) {
    return true;
  }
}

export function markOnboardingSeen() {
  try {
    localStorage.setItem(STORAGE_KEY, "done");
  } catch (error) {
    // storage is a convenience here, never a requirement
  }
}

/** Replay the tour from anywhere (Settings, the guide). */
export function openOnboarding() {
  window.dispatchEvent(new Event(EVENT));
}

export function onOnboardingOpen(handler) {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}