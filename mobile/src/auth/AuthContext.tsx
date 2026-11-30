import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiError, api, setAuthToken, setUnauthorizedHandler } from '../api/client';
import type { Me } from '../api/types';

const TOKEN_KEY = 'roomfit.token';

interface Auth {
  loading: boolean;
  me: Me | null;
  signIn: (token: string, me: Me) => Promise<void>;
  setMe: (me: Me) => void;
  refreshMe: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<Me | null>(null);

  const signOut = useCallback(async () => {
    setAuthToken(null);
    setMe(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      signOut();
    });
    (async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (token) {
          setAuthToken(token);
          setMe(await api.me());
        }
      } catch (e) {
        // Server unreachable: keep the token, but show the login flow until it is back.
        if (e instanceof ApiError && e.status === 401) await signOut();
        else setAuthToken(null);
      } finally {
        setLoading(false);
      }
    })();
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const signIn = useCallback(async (token: string, user: Me) => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setAuthToken(token);
    setMe(user);
  }, []);

  const refreshMe = useCallback(async () => {
    setMe(await api.me());
  }, []);

  const value = useMemo(
    () => ({ loading, me, signIn, setMe, refreshMe, signOut }),
    [loading, me, signIn, refreshMe, signOut],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): Auth {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
