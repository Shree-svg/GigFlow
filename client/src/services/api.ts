import axios from 'axios';

// The localStorage API-base override lets whoever controls that value point
// the app (and the user's JWT) at an arbitrary server, so it only exists in
// explicit public-demo builds. Default/production builds always use the
// build-time VITE_API_URL (or the built-in fallback) and ignore any stale
// override left in localStorage.
const PUBLIC_DEMO = import.meta.env.VITE_PUBLIC_DEMO === 'true';

const DEFAULT_API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? 'https://smart-leads-api-50yq.onrender.com/api'
    : 'http://localhost:5001/api');

const api = axios.create({
  baseURL: DEFAULT_API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Attach JWT token to every request; demo builds may override the base URL.
api.interceptors.request.use(
  (config) => {
    config.baseURL = PUBLIC_DEMO
      ? localStorage.getItem('VITE_API_URL') || DEFAULT_API_BASE
      : DEFAULT_API_BASE;

    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
