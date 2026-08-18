import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { ApiError } from '@/types';
import { storage } from '@/utils/storage';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';

const AUTH_TOKEN_KEY = 'agodes_auth_token';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request Interceptor: Attach Bearer JWT
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = storage.get<string | null>(AUTH_TOKEN_KEY, null);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Format error responses
apiClient.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<{ message?: string; errors?: Record<string, string[]> }>) => {
    const formattedError: ApiError = {
      statusCode: error.response?.status || 500,
      message:
        error.response?.data?.message ||
        error.message ||
        'An unexpected network error occurred.',
      errors: error.response?.data?.errors,
      timestamp: new Date().toISOString(),
    };

    // Auto-handle 401 Unauthorized
    if (error.response?.status === 401) {
      storage.remove(AUTH_TOKEN_KEY);
    }

    return Promise.reject(formattedError);
  }
);
