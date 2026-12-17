import axios from 'axios';

export const TOKEN_KEY = 'eventsphere_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 25000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthAttempt = /\/auth\/(login|register)/.test(url);
    if (status === 401 && !isAuthAttempt) {
      window.dispatchEvent(new CustomEvent('eventsphere:auth-expired'));
    }
    return Promise.reject(error);
  },
);

export const apiError = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.details?.[0]?.message ||
  error?.message ||
  'Something went wrong. Please try again.';

export default api;
