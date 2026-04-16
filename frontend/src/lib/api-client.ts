import axios from "axios";
import { useAuthStore } from "@/features/auth";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      const { clearAuth } = useAuthStore.getState();
      clearAuth();
      
      // Redirect to login if in browser
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
        const message = encodeURIComponent("Phiên làm việc đã hết hạn.");
        window.location.href = `/login?message=${message}`;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
