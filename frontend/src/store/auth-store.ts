/**
 * Authentication state store using Zustand
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type User } from "@/types";
import { tokenStorage } from "@/lib/api-client";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setUser: (user: User) => void;
  setTokens: (access: string, refresh: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;

  hasRole: (role: string) => boolean;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) => set({ user, isAuthenticated: true }),

      setTokens: (access, refresh) => {
        tokenStorage.setTokens(access, refresh);
      },

      logout: () => {
        tokenStorage.clearTokens();
        set({ user: null, isAuthenticated: false });
      },

      setLoading: (loading) => set({ isLoading: loading }),

      hasRole: (role) => {
        const user = get().user;
        return user?.roles?.some((r) => r.name === role) ?? false;
      },

      isAdmin: () => {
        const user = get().user;
        return (
          user?.roles?.some((r) =>
            ["system_administrator", "general_manager"].includes(r.name)
          ) ?? false
        );
      },
    }),
    {
      name: "nolan-auth",
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
