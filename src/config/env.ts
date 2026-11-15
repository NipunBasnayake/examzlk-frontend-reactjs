const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
if (!apiBaseUrl) throw new Error('VITE_API_BASE_URL is required');
export const config = { appName: import.meta.env.VITE_APP_NAME || 'EXAMZ.LK', apiBaseUrl, environment: import.meta.env.VITE_APP_ENV || 'development' } as const;
