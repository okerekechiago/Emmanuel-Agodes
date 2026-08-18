import { IAuthenticationService, AuthResponse, LoginDTO, RegisterDTO, User } from '@/types';
import { apiClient, USE_MOCK_API } from './client';
import { mockDb } from './mock/mockDatabase';
import { storage } from '@/utils/storage';

const AUTH_TOKEN_KEY = 'agodes_auth_token';

export const authService: IAuthenticationService = {
  login: async (dto: LoginDTO): Promise<AuthResponse> => {
    if (USE_MOCK_API) {
      const res = await mockDb.login(dto);
      storage.set(AUTH_TOKEN_KEY, res.tokens.accessToken);
      return res;
    }
    const res = await apiClient.post<AuthResponse>('/api/auth/login', dto);
    const data = res as unknown as AuthResponse;
    storage.set(AUTH_TOKEN_KEY, data.tokens.accessToken);
    return data;
  },

  registerConsumer: async (dto: RegisterDTO): Promise<AuthResponse> => {
    if (USE_MOCK_API) {
      const res = await mockDb.registerConsumer(dto);
      storage.set(AUTH_TOKEN_KEY, res.tokens.accessToken);
      return res;
    }
    const res = await apiClient.post<AuthResponse>('/api/auth/register-consumer', dto);
    const data = res as unknown as AuthResponse;
    storage.set(AUTH_TOKEN_KEY, data.tokens.accessToken);
    return data;
  },

  getCurrentUser: async (): Promise<User | null> => {
    if (USE_MOCK_API) {
      return mockDb.getCurrentUser();
    }
    try {
      const res = await apiClient.get<User>('/api/auth/me');
      return res as unknown as User;
    } catch {
      return null;
    }
  },

  logout: async (): Promise<void> => {
    storage.remove(AUTH_TOKEN_KEY);
    if (USE_MOCK_API) {
      return mockDb.logout();
    }
    await apiClient.post('/api/auth/logout');
  },

  forgotPassword: async (email: string): Promise<{ message: string }> => {
    if (USE_MOCK_API) {
      return mockDb.forgotPassword(email);
    }
    const res = await apiClient.post<{ message: string }>('/api/auth/forgot-password', { email });
    return res as unknown as { message: string };
  },
};

export const authApi = {
  login: authService.login,
  register: authService.registerConsumer,
  getCurrentUser: authService.getCurrentUser,
  logout: authService.logout,
  forgotPassword: authService.forgotPassword,
};
