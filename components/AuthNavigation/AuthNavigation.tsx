'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { logout } from '@/lib/api/clientApi';
import { useAuthStore } from '@/lib/store/authStore';
import css from './AuthNavigation.module.css';

export default function AuthNavigation() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearIsAuthenticated = useAuthStore((state) => state.clearIsAuthenticated);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch {
      // Clear the local auth state even if the server session already expired.
    } finally {
      clearIsAuthenticated();
      router.push('/sign-in');
      router.refresh();
      setIsLoggingOut(false);
    }
  };

  if (isAuthenticated) {
    return (
      <li className={css.navigationItem}>
        <Link href="/profile" prefetch={false} className={css.navigationLink}>Profile</Link>
        <p className={css.userEmail}>{user?.email}</p>
        <button className={css.logoutButton} type="button" onClick={handleLogout} disabled={isLoggingOut}>
          {isLoggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </li>
    );
  }

  return (
    <>
      <li className={css.navigationItem}>
        <Link href="/sign-in" prefetch={false} className={css.navigationLink}>Login</Link>
      </li>
      <li className={css.navigationItem}>
        <Link href="/sign-up" prefetch={false} className={css.navigationLink}>Sign up</Link>
      </li>
    </>
  );
}
