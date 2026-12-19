const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'Plot Marketplace',
  apiBaseUrl,
  apiOrigin: apiBaseUrl.replace(/\/api\/v1\/?$/, ''),
} as const;
