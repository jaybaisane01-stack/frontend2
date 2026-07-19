import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      login: (userData, access, refresh) => set({
        user: userData,
        accessToken: access,
        refreshToken: refresh,
        isAuthenticated: true,
      }),

      setTokens: (access, refresh) => set((state) => ({
        ...state,
        accessToken: access,
        refreshToken: refresh || state.refreshToken,
      })),

      logout: () => set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      }),
    }),
    {
      name: 'auth-storage', // Key for localStorage
    }
  )
);