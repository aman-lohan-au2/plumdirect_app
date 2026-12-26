import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { authService } from '../services/authService';
import { setUnauthorizedHandler } from '../services/axiosConfig';
import { pushService } from '../services/pushService';
import { queryClient } from '../services/queryClient';
import type { AccountType, User } from '../types/models';
import { clearSession, getToken, loadUser, saveSession, saveUser } from '../utils/tokenStorage';

interface AuthContextType {
  currentUser: User | null;
  accountType: AccountType;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  /** Saves the session from a verified OTP. */
  signIn: (token: string, user: User) => Promise<void>;
  /** Re-reads the user (e.g. after sign-up set the account type). */
  refreshUser: () => Promise<User | null>;
  setUser: (user: User) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Who is signed in. Customers can browse and fill in a job as a guest, so
 * many screens work with `currentUser` null. The account type is set by the
 * server when sign-up completes and can't be changed from the phone.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const signOut = useCallback(async () => {
    await pushService.unregister();
    await clearSession();
    queryClient.clear();
    setCurrentUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(signOut);
    (async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const saved = await loadUser();
        if (saved) setCurrentUser(saved);
        // Confirm the token still works and pick up any account type change.
        const { user } = await authService.me();
        setCurrentUser(user);
        await saveUser(user);
      } catch (e) {
        // Offline: keep the saved user. A 401 already signed out.
        console.warn('Auth check skipped:', e);
      } finally {
        setIsAuthLoading(false);
      }
    })();
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  // Register this phone for push once the account has a side.
  useEffect(() => {
    if (currentUser?.accountType) pushService.register();
  }, [currentUser?.id, currentUser?.accountType]);

  const signIn = useCallback(async (token: string, user: User) => {
    queryClient.clear();
    await saveSession(token, user);
    setCurrentUser(user);
  }, []);

  const setUser = useCallback(async (user: User) => {
    await saveUser(user);
    setCurrentUser(user);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { user } = await authService.me();
      await saveUser(user);
      setCurrentUser(user);
      return user;
    } catch {
      return null;
    }
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      currentUser,
      accountType: currentUser?.accountType ?? null,
      isAuthenticated: currentUser != null,
      isAuthLoading,
      signIn,
      refreshUser,
      setUser,
      signOut,
    }),
    [currentUser, isAuthLoading, signIn, refreshUser, setUser, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
