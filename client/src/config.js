// Base URL for API calls. Uses VITE_API_URL environment variable if provided, else falls back to local server.
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
