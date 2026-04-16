"use client";

import { useEffect, ReactNode } from "react";
import { useAuthStore } from "../stores/auth.store";
import { useRouter, usePathname } from "next/navigation";

export function AuthProvider({ children }: { children: ReactNode }) {
  const { clearAuth, isAuthenticated, isLoading, setLoading } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Check if auth is initialized
    setLoading(false);

    // Sync auth state across tabs
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "taskflow-auth") {
        if (!event.newValue) {
          // Auth cleared in another tab
          clearAuth();
          router.push("/login");
        } else {
          // Auth updated in another tab
          // Zustand persist handles the actual state update
          try {
            const newState = JSON.parse(event.newValue);
            if (!newState.state.isAuthenticated) {
              clearAuth();
              router.push("/login");
            }
          } catch (e) {
            console.error("Error parsing storage sync", e);
          }
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [clearAuth, router, setLoading]);

  return <>{children}</>;
}
