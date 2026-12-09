import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getDataMode, type DataMode } from '../data/store';
import * as store from '../data/store';
import { getSupabase, isSupabaseConfigured } from '../lib/supabase';
import type { AppUser, BankDetails, SignupStartResult, VerificationStatus } from '../types';
import { useIdleLogout } from './useIdleLogout';

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  dataMode: DataMode;
  refresh: () => Promise<void>;
  login: (phone: string, password: string) => Promise<AppUser>;
  signupRider: (input: {
    fullName: string;
    phone: string;
    password: string;
    email: string;
  }) => Promise<SignupStartResult>;
  verifyEmailPin: (email: string, pin: string) => Promise<AppUser>;
  resendEmailPin: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  submitVerification: (input: {
    idDocName: string;
    idDocDataUrl: string;
    selfieName: string;
    selfieDataUrl: string;
  }) => Promise<void>;
  saveBankDetails: (details: BankDetails) => Promise<void>;
  setVerificationStatus: (
    riderId: string,
    status: Extract<VerificationStatus, 'approved' | 'rejected'>,
    note?: string
  ) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const dataMode = getDataMode();

  const refresh = useCallback(async () => {
    const current = await store.getCurrentUser();
    setUser(current);
  }, []);

  const logout = useCallback(async () => {
    await store.logout();
    setUser(null);
  }, []);

  useIdleLogout(Boolean(user), () => {
    void logout();
  });

  useEffect(() => {
    let alive = true;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      try {
        const current = await store.getCurrentUser();
        if (alive) setUser(current);
      } finally {
        if (alive) setLoading(false);
      }

      if (isSupabaseConfigured()) {
        const supabase = getSupabase();
        const { data } = supabase.auth.onAuthStateChange(async (event) => {
          if (!alive) return;
          if (event === 'SIGNED_OUT') {
            setUser(null);
            return;
          }
          try {
            const current = await store.getCurrentUser();
            if (alive) setUser(current);
          } catch {
            if (alive) setUser(null);
          }
        });
        unsubscribe = () => data.subscription.unsubscribe();
      }
    })();

    return () => {
      alive = false;
      unsubscribe?.();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      dataMode,
      refresh,
      login: async (phone, password) => {
        const next = await store.login(phone, password);
        setUser(next);
        return next;
      },
      signupRider: async (input) => {
        // New signups stay logged out until email PIN succeeds
        return store.signupRider(input);
      },
      verifyEmailPin: async (email, pin) => {
        const next = await store.verifyEmailPin(email, pin);
        setUser(next);
        return next;
      },
      resendEmailPin: (email) => store.resendEmailPin(email),
      logout,
      submitVerification: async (input) => {
        if (!user) throw new Error('Not signed in.');
        const next = await store.submitVerification({ userId: user.id, ...input });
        setUser(next);
      },
      saveBankDetails: async (details) => {
        if (!user) throw new Error('Not signed in.');
        const next = await store.saveBankDetails(user.id, details);
        setUser(next);
      },
      setVerificationStatus: async (riderId, status, note) => {
        await store.setVerificationStatus({ riderId, status, note });
        await refresh();
      },
    }),
    [user, loading, dataMode, refresh, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
