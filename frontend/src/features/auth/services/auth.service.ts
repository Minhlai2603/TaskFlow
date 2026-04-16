import { useAuthStore } from "../stores/auth.store";
import { authApi } from "../apis/auth.api";
import { LoginInput, RegisterInput } from "../schemas/auth.schema";

export const authService = {
  login: async (data: LoginInput) => {
    const response = await authApi.login(data);

    if (response.success && response.data) {
      const { user, token } = response.data;
      // Update store state
      useAuthStore.getState().setAuth(user, token);
    }

    return response;
  },

  register: async (data: RegisterInput) => {
    const response = await authApi.register(data);
    return response;
  },

  logout: async () => {
    try {
      await authApi.logout();
    } finally {
      // Always clear local auth state
      useAuthStore.getState().clearAuth();
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await authApi.me();
      if (response.success && response.data) {
        useAuthStore.getState().updateUser(response.data);
      }
      return response;
    } catch (error) {
      useAuthStore.getState().clearAuth();
      throw error;
    }
  },
};
