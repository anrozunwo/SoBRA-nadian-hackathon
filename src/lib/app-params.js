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
