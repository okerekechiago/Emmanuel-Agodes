import { create } from 'zustand';
import { storage } from '@/utils/storage';

interface UIState {
  theme: 'dark' | 'light';
  isSidebarCollapsed: boolean;
  isMobileMenuOpen: boolean;
  isNotificationDropdownOpen: boolean;
  isUploadModalOpen: boolean;

  // Actions
  toggleTheme: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleNotificationDropdown: () => void;
  setNotificationDropdownOpen: (open: boolean) => void;
  setUploadModalOpen: (open: boolean) => void;
}

const THEME_KEY = 'agodes_ui_theme';

export const useUIStore = create<UIState>((set, get) => ({
  theme: storage.get<'dark' | 'light'>(THEME_KEY, 'dark'),
  isSidebarCollapsed: false,
  isMobileMenuOpen: false,
  isNotificationDropdownOpen: false,
  isUploadModalOpen: false,

  toggleTheme: () => {
    const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
    storage.set(THEME_KEY, nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ theme: nextTheme });
  },

  setTheme: (theme) => {
    storage.set(THEME_KEY, theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ theme });
  },

  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ isSidebarCollapsed: collapsed }),

  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),

  toggleNotificationDropdown: () =>
    set((state) => ({ isNotificationDropdownOpen: !state.isNotificationDropdownOpen })),
  setNotificationDropdownOpen: (open) => set({ isNotificationDropdownOpen: open }),

  setUploadModalOpen: (open) => set({ isUploadModalOpen: open }),
}));
