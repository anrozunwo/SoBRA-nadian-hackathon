import { createClient } from '@base44/sdk';

// Auth was removed from the app; clear any stale tokens from previous sessions
if (typeof window !== 'undefined') {
  try {
    window.localStorage.removeItem('base44_access_token');
    window.localStorage.removeItem('token');
  } catch (_) {}
}

export const base44 = createClient({
  appId: import.meta.env.VITE_BASE44_APP_ID || '6ac6b644649b511b7dbb4b72',
});

export const db = base44;

// Expose globally for components that access: const db = globalThis.__B44_DB__ || stub
if (typeof globalThis !== 'undefined') {
  globalThis.__B44_DB__ = base44;
}

export default base44;