const STORAGE_KEY = "sobra.welcome";

/** The welcome overlay appears on the first open of this device. */
export function isWelcomePending() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "done";
  } catch (error) {
    return true;
  }
}

export function markWelcomeSeen() {
  try {
    localStorage.setItem(STORAGE_KEY, "done");
  } catch (error) {
    // storage is a convenience here, never a requirement
  }
}