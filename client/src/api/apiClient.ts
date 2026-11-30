import axios from 'axios';
import { APP_CONFIG } from '../config/appConfig';

const ACCESS_TOKEN_KEY = 'serene_access_token';
const REFRESH_TOKEN_KEY = 'serene_refresh_token';

let inMemoryAccessToken: string | null = null;
let inMemoryRefreshToken: string | null = null;

export const getAccessToken = (): string | null => {
  if (inMemoryAccessToken) return inMemoryAccessToken;
  try {
    const stored = localStorage.getItem(ACCESS_TOKEN_KEY) || sessionStorage.getItem(ACCESS_TOKEN_KEY);
    if (stored) {
      inMemoryAccessToken = stored;
      return stored;
    }
  } catch {}
  return null;
};

export const getRefreshToken = (): string | null => {
  if (inMemoryRefreshToken) return inMemoryRefreshToken;
  try {
    const stored = localStorage.getItem(REFRESH_TOKEN_KEY) || sessionStorage.getItem(REFRESH_TOKEN_KEY);
    if (stored) {
      inMemoryRefreshToken = stored;
      return stored;
    }
  } catch {}
  return null;
};

export const setAuthTokens = (tokens: { accessToken?: string; refreshToken?: string } | null) => {
  if (!tokens) {
    inMemoryAccessToken = null;
    inMemoryRefreshToken = null;
    try {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      sessionStorage.removeItem(ACCESS_TOKEN_KEY);
      sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    } catch {}
    return;
  }

  if (tokens.accessToken) {
    inMemoryAccessToken = tokens.accessToken;
    try {
      localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    } catch {}
  }

  if (tokens.refreshToken) {
    inMemoryRefreshToken = tokens.refreshToken;
    try {
      localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
    } catch {}
  }
};

export const clearAuthTokens = () => {
  setAuthTokens(null);
};

export const api = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach Authorization header if access token exists
api.interceptors.request.use(config => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: any = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
};

// Response interceptor with automatic 401 refresh token retry & token synchronization
api.interceptors.response.use(
  response => {
    if (response?.data?.accessToken) {
      setAuthTokens({
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken
      });
    }
    return response;
  },
  async error => {
    const originalRequest = error.config;

    // Do not retry refresh route itself or login/signup routes
    if (
      originalRequest.url?.includes('/auth/refresh') ||
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/signup')
    ) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => api(originalRequest))
          .catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = getRefreshToken();
        const refreshRes = await api.post('/auth/refresh', { refreshToken });
        if (refreshRes?.data?.accessToken) {
          setAuthTokens({
            accessToken: refreshRes.data.accessToken,
            refreshToken: refreshRes.data.refreshToken
          });
        }
        processQueue(null);
        return api(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr);
        clearAuthTokens();
        // Clear auth state in window if refresh fails
        window.dispatchEvent(new CustomEvent('serene:session-expired'));
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
