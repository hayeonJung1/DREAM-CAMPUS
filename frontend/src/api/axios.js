import axios from 'axios';

export const AUTH_TOKEN_KEY = 'dream-campus-token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(AUTH_TOKEN_KEY);

  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url ?? '';
    const isPublicAuthRequest = /\/auth\/(login|register)$/.test(requestUrl);

    if (status === 401 && !isPublicAuthRequest) {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
      window.dispatchEvent(new Event('dreamcampus:unauthorized'));
    }

    const message =
      error.response?.data?.message ?? '서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.';
    const wrapped = new Error(message);
    wrapped.status = status;
    return Promise.reject(wrapped);
  },
);

export default api;
