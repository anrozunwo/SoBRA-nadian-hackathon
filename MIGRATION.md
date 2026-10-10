# Base44 Frontend Local Development Setup Guide

A complete guide for engineers and AI agents to set up a freshly exported/cloned Base44 repository to run the frontend locally at `http://localhost:5173/` using **pnpm**, backed by the live, hosted Base44 cloud backend (without needing the local Base44 CLI or Deno).

---

## Overview & Architecture

When exporting a project from Base44, the generated repository is designed around Base44's cloud sandbox or local Deno emulator (`base44 dev`). If your goal is to run **only the frontend locally with Vite** while communicating with Base44's hosted backend (auth, entities, APIs), the raw export contains several missing imports and stubbed clients that must be adapted.

### How the Local Architecture Works
1. **Frontend**: Vite + React dev server running locally on `http://localhost:5173/`.
2. **Reverse Proxy**: `@base44/vite-plugin` proxies all `/api/*` network requests directly to `https://base44.app`.
3. **SDK Client**: `@base44/sdk` (`createClient`) is configured with the app ID (`VITE_BASE44_APP_ID`) to talk to Base44 backend services.
4. **Global Scope**: Base44 UI components expect `globalThis.__B44_DB__` to be available globally; our client initializes and mounts it on application boot.

---

## Step-by-Step Setup Guide

### 1. Install Dependencies with pnpm

Install the project dependencies using `pnpm`:

```bash
pnpm install
```

Ensure the following key packages are installed in `package.json`:
- `@base44/sdk`
- `@base44/vite-plugin`
- `react`, `react-dom`, `react-router-dom`

---

### 2. Configure Environment Variables

Create `.env.local` (and a `.env.example` template) in the root of the repository:

```bash
# .env.local
VITE_BASE44_APP_ID=6ac6b644649b511b7dbb4b72
# Tells @base44/vite-plugin to proxy /api -> Base44 hosted cloud backend
VITE_BASE44_APP_BASE_URL=https://base44.app
```

Ensure `.gitignore` ignores local secrets while keeping `.env.example` tracked:
```gitignore
# env
.env.local
```

---

### 3. Fix Missing Import in `vite.config.js`

In raw Base44 exports, `vite.config.js` invokes `base44({...})` in the plugins array but forgets to import it, which causes `ReferenceError: base44 is not defined`.

**File:** [`vite.config.js`](file:///Users/aa/git/github_fwngxue/sobra-base44/vite.config.js)
```javascript
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import base44 from '@base44/vite-plugin' // <-- Ensure this import is present

export default defineConfig({
  plugins: [
    base44({
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
      hmrNotifier: true,
      navigationNotifier: true,
      analyticsTracker: true,
      visualEditAgent: true
    }),
    react(),
  ]
});
```

> **Why this matters**: In addition to fixing the reference error, `@base44/vite-plugin` reads `VITE_BASE44_APP_BASE_URL` and automatically sets up the dev proxy:  
> `[base44] Proxy enabled: /api -> https://base44.app`.

---

### 4. Wire the Live SDK Client in `src/api/base44Client.js`

Raw Base44 exports provide a dummy stub returning empty mock arrays and dummy auth. Replace the stub with a real `@base44/sdk` client and bind it to `globalThis.__B44_DB__`.

**File:** [`src/api/base44Client.js`](file:///Users/aa/git/github_fwngxue/sobra-base44/src/api/base44Client.js)
```javascript
import { createClient } from '@base44/sdk';

export const base44 = createClient({
  appId: import.meta.env.VITE_BASE44_APP_ID || '6ac6b644649b511b7dbb4b72',
});

export const db = base44;

// Expose globally for components that access: const db = globalThis.__B44_DB__ || stub
if (typeof globalThis !== 'undefined') {
  globalThis.__B44_DB__ = base44;
}

export default base44;
```

---

### 5. Initialize the DB Client in `src/main.jsx`

All pages and components in the app access the database via:
```javascript
const db = globalThis.__B44_DB__ || { auth: { ... }, entities: new Proxy(...) };
```
In Base44's cloud sandbox, `window.__B44_DB__` was injected by their runtime container. In standalone Vite, `import '@/api/base44Client'` must be imported at the very top of `src/main.jsx` before any components or routes load.

**File:** [`src/main.jsx`](file:///Users/aa/git/github_fwngxue/sobra-base44/src/main.jsx)
```javascript
import React from 'react'
import ReactDOM from 'react-dom/client'
import '@/api/base44Client' // <-- Ensure base44 client is loaded & globalThis.__B44_DB__ is set
import App from '@/App.jsx'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

---

### 6. Fix Undefined `getAccessToken()` in `src/lib/app-params.js`

In raw Base44 exports, `src/lib/app-params.js` calls `token: getAccessToken()`, but `getAccessToken` is never defined or imported in the file. When `AuthContext.jsx` mounts on application startup, this triggers an immediate `ReferenceError: getAccessToken is not defined` crash.

Replace it with safe token extraction from URL search parameters or `localStorage`:

**File:** [`src/lib/app-params.js`](file:///Users/aa/git/github_fwngxue/sobra-base44/src/lib/app-params.js)
```javascript
const isNode = typeof window === 'undefined';

const isClearAccessTokenRequested = () =>
	!isNode && new URLSearchParams(window.location.search).get("clear_access_token") === 'true';

const clearStoredAccessToken = () => {
	if (!isNode) {
		window.localStorage.removeItem('base44_access_token');
		window.localStorage.removeItem('token');
	}
};

const getStoredToken = () => {
	if (isNode) return null;
	try {
		const params = new URLSearchParams(window.location.search);
		const urlToken = params.get('access_token');
		if (urlToken) return urlToken;
		return window.localStorage.getItem('base44_access_token') || null;
	} catch {
		return null;
	}
};

const getAppParams = () => {
	if (isClearAccessTokenRequested()) {
		clearStoredAccessToken();
	}
	return {
		appId: import.meta.env.VITE_BASE44_APP_ID || '6ac6b644649b511b7dbb4b72',
		token: getStoredToken(),
		functionsVersion: import.meta.env.VITE_BASE44_FUNCTIONS_VERSION,
		appBaseUrl: import.meta.env.VITE_BASE44_APP_BASE_URL || 'https://base44.app',
	};
};

export const appParams = {
	...getAppParams()
};
```

---

### 7. Resolve Static Assets & Images in `public/images`

Exported code from Base44 references images via remote Wix CDN URLs like:
`https://media.db.com/images/public/<appId>/<hash>_generated_image.png`
These URLs are unreachable in local development. The assets are stored locally under `public/images/` as `.avif` files.

1. **Update `src/lib/areaImages.js`**:
   Change `BASE` to `/images` and point references to `/images/<hash>_generated_image.avif`.

2. **Update `src/pages/SimpleGuide.jsx`**:
   Change `HERO_IMG` and `HOW_IMG` to `/images/<hash>_generated_image.avif`.

3. **Compatibility**:
   Symlinks for `.png` are generated in `public/images/` pointing to the corresponding `.avif` files so that both formats resolve properly.

---

## Verification & Running

### 1. Start the Development Server
```bash
pnpm dev
```

You should see:
```text
[base44] Proxy enabled: /api -> https://base44.app
VITE v... ready in ... ms

➜  Local:   http://localhost:5173/
```

### 2. Verify Code Quality & Build
```bash
# Verify no lint errors
pnpm run lint

# Verify full production build
pnpm run build
```

---

## Checklist for AI Agents Setting Up New Base44 Clones

When an AI agent clones a fresh Base44 repository to run frontend locally:
- [ ] Run `pnpm install`
- [ ] Create `.env.local` with `VITE_BASE44_APP_ID` and `VITE_BASE44_APP_BASE_URL=https://base44.app`
- [ ] Check `vite.config.js`: Ensure `import base44 from '@base44/vite-plugin'` exists
- [ ] Check `src/api/base44Client.js`: Ensure `createClient({ appId })` is used and sets `globalThis.__B44_DB__`
- [ ] Check `src/main.jsx`: Ensure `import '@/api/base44Client'` is placed before `App` import
- [ ] Check `src/lib/app-params.js`: Ensure `getAccessToken()` call is replaced with safe `getStoredToken()` helper
- [ ] Resolve images: Map remote `media.db.com` references to local `/images/` path in `public/images`
- [ ] Run `pnpm run lint` and `pnpm run build` to confirm clean compilation
