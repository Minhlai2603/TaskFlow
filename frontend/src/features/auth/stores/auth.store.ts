import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { User, AuthState } from "../types/auth.types";

interface AuthActions {
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  setLoading: (isLoading: boolean) => void;
  updateUser: (user: User) => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,
      setAuth: (user, token) => {
        // Set cookie for middleware access (7 days)
        if (typeof document !== "undefined") {
          document.cookie = `taskflow_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=lax`;
        }
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      },
      clearAuth: () => {
        // Clear cookie
        if (typeof document !== "undefined") {
          document.cookie = "taskflow_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        }
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },
      setLoading: (isLoading) => set({ isLoading }),
      updateUser: (user) => set({ user }),
    }),
    {
      name: "taskflow-auth",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
