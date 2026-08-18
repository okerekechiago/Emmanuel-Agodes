import { create } from 'zustand';
import { User, LoginDTO, RegisterDTO, UpdateUserProfileDTO } from '@/types';
import { authService } from '@/services/api/authService';
import { userService } from '@/services/api/userService';
import { storage } from '@/utils/storage';

const USER_STORAGE_KEY = 'agodes_auth_user';

interface AuthStoreState {
  user: User | null;
  isAuthenticated: boolean;
  isCreator: boolean;
  isConsumer: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  login: (dto: LoginDTO) => Promise<void>;
  register: (dto: RegisterDTO) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateProfile: (dto: UpdateUserProfileDTO) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStoreState>((set, get) => {
  const initialUser = storage.get<User | null>(USER_STORAGE_KEY, null);

  return {
    user: initialUser,
    isAuthenticated: !!initialUser,
    isCreator: initialUser?.role === 'creator',
    isConsumer: initialUser?.role === 'consumer',
    isLoading: false,
    isInitialized: false,
    error: null,

    login: async (dto: LoginDTO) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authService.login(dto);
        storage.set(USER_STORAGE_KEY, response.user);
        set({
          user: response.user,
          isAuthenticated: true,
          isCreator: response.user.role === 'creator',
          isConsumer: response.user.role === 'consumer',
          isLoading: false,
          error: null,
        });
      } catch (err: unknown) {
        const msg = (err as { message?: string })?.message || 'Login failed. Please check your credentials.';
        set({
          error: msg,
          isLoading: false,
          isAuthenticated: false,
          isCreator: false,
          isConsumer: false,
          user: null,
        });
        throw err;
      }
    },

    register: async (dto: RegisterDTO) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authService.registerConsumer(dto);
        storage.set(USER_STORAGE_KEY, response.user);
        set({
          user: response.user,
          isAuthenticated: true,
          isCreator: false,
          isConsumer: true,
          isLoading: false,
          error: null,
        });
      } catch (err: unknown) {
        const msg = (err as { message?: string })?.message || 'Registration failed. Please try again.';
        set({
          error: msg,
          isLoading: false,
          isAuthenticated: false,
          isCreator: false,
          isConsumer: false,
          user: null,
        });
        throw err;
      }
    },

    logout: async () => {
      set({ isLoading: true });
      try {
        await authService.logout();
      } finally {
        storage.remove(USER_STORAGE_KEY);
        set({
          user: null,
          isAuthenticated: false,
          isCreator: false,
          isConsumer: false,
          isLoading: false,
          error: null,
        });
      }
    },

    checkAuth: async () => {
      set({ isLoading: true });
      try {
        const user = await authService.getCurrentUser();
        if (user) {
          storage.set(USER_STORAGE_KEY, user);
          set({
            user,
            isAuthenticated: true,
            isCreator: user.role === 'creator',
            isConsumer: user.role === 'consumer',
            isInitialized: true,
            isLoading: false,
          });
        } else {
          storage.remove(USER_STORAGE_KEY);
          set({
            user: null,
            isAuthenticated: false,
            isCreator: false,
            isConsumer: false,
            isInitialized: true,
            isLoading: false,
          });
        }
      } catch {
        storage.remove(USER_STORAGE_KEY);
        set({
          user: null,
          isAuthenticated: false,
          isCreator: false,
          isConsumer: false,
          isInitialized: true,
          isLoading: false,
        });
      }
    },

    updateProfile: async (dto: UpdateUserProfileDTO) => {
      const { user } = get();
      if (!user) throw new Error('Not authenticated');

      set({ isLoading: true, error: null });
      try {
        const updated = await userService.updateUserProfile(user.id, dto);
        storage.set(USER_STORAGE_KEY, updated);
        set({
          user: updated,
          isCreator: updated.role === 'creator',
          isConsumer: updated.role === 'consumer',
          isLoading: false,
        });
      } catch (err: unknown) {
        const msg = (err as { message?: string })?.message || 'Failed to update profile.';
        set({ error: msg, isLoading: false });
        throw err;
      }
    },

    clearError: () => set({ error: null }),
  };
});
