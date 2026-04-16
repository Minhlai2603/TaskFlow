import api from "@/lib/api-client";
import { AuthResponse, User } from "../types/auth.types";
import { LoginInput, RegisterInput } from "../schemas/auth.schema";

export const authApi = {
  login: async (data: LoginInput): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/login", data);
    return response.data;
  },

  register: async (data: RegisterInput): Promise<{ success: boolean; data?: User; error?: string }> => {
    const response = await api.post<{ success: boolean; data?: User; error?: string }>("/auth/register", data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await api.post("/auth/logout");
  },

  me: async (): Promise<{ success: boolean; data?: User; error?: string }> => {
    const response = await api.get<{ success: boolean; data?: User; error?: string }>("/auth/me");
    return response.data;
  },
};
