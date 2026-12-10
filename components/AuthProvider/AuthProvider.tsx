'use client';

import { useEffect, type ReactNode } from 'react';
import { checkSession, getMe } from '@/lib/api/clientApi';
import { useAuthStore } from '@/lib/store/authStore';

export default function AuthProvider({ children }: { children: ReactNode }) {
  const setUser = useAuthStore((state) => state.setUser);
  const clearIsAuthenticated = useAuthStore((state) => state.clearIsAuthenticated);

  useEffect(() => {
    let isActive = true;

    const syncAuth = async () => {
      try {
        const session = await checkSession();
        if (!isActive) return;

        if (!session.success) {
          clearIsAuthenticated();
          return;
        }

        const user = await getMe();
        if (isActive) setUser(user);
      } catch {
        if (isActive) clearIsAuthenticated();
      }
    };

    void syncAuth();
    return () => {
      isActive = false;
    };
  }, [setUser, clearIsAuthenticated]);

  return children;
}
