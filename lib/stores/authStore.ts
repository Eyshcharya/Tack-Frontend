import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/lib/types/user';

function syncAccessTokenCookie(token: string | null) {
  if (typeof document === 'undefined') return;
  if (token) {
    document.cookie = `accessToken=${token}; path=/; SameSite=Lax`;
  } else {
    document.cookie = 'accessToken=; path=/; Max-Age=0';
  }
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  hasHydrated: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
}

// Derived selector - ensures isAuthenticated is always in sync with accessToken
export const selectIsAuthenticated = (state: AuthState) => !!state.accessToken;

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      hasHydrated: false,
      setAuth: (user, accessToken, refreshToken) => {
        syncAccessTokenCookie(accessToken);
        set({ user, accessToken, refreshToken });
      },
      setTokens: (accessToken, refreshToken) => {
        syncAccessTokenCookie(accessToken);
        set({ accessToken, refreshToken });
      },
      setUser: (user) => set({ user }),
      clearAuth: () => {
        syncAccessTokenCookie(null);
        set({ user: null, accessToken: null, refreshToken: null });
      },
    }),
    {
      name: 'tack-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          syncAccessTokenCookie(state.accessToken ?? null);
        }
        useAuthStore.setState({ hasHydrated: true });
      },
    },
  ),
);
