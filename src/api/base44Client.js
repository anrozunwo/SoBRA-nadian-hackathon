import { createClient } from '@base44/sdk';

export const base44 = createClient({
  appId: import.meta.env.VITE_BASE44_APP_ID || '6ac6b644649b511b7dbb4b72',
  appBaseUrl: import.meta.env.VITE_BASE44_APP_BASE_URL || 'https://base44.app',
  serverUrl: import.meta.env.VITE_BASE44_SERVER_URL || 'https://base44.app',
});

export const db = base44;

// Expose globally for components that access: const db = globalThis.__B44_DB__ || stub
if (typeof globalThis !== 'undefined') {
  globalThis.__B44_DB__ = base44;
}

export default base44;