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
    const hadToken = Boolean(window.localStorage.getItem(AUTH_TOKEN_KEY));

    // 토큰이 있었는데 401이면 만료/무효로 보고 로그인 창을 띄운다.
    // 토큰이 없는 비로그인 사용자는 각 화면이 알아서 처리한다(예: 공부 타이머 게스트 모드).
    if (status === 401 && !isPublicAuthRequest && hadToken) {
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