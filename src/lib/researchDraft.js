/**
 * The research configuration is collected completely before any external
 * request is made. It is carried between the configure, review and start
 * steps through session storage so a page refresh never loses the settings.
 */

const KEY = "sobra.research.draft";

export function readDraft() {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

export function writeDraft(draft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch (error) {
    // session storage may be unavailable in private modes; the flow still works in-session
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch (error) {
    // nothing to clean up
  }
}