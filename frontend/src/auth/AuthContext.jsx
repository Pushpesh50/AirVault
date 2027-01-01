import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  apiRequest,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../services/api';
import { AuthContext } from './authContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  useEffect(() => {
    if (!getStoredToken()) return undefined;

    const controller = new AbortController();
    apiRequest('/auth/me', { signal: controller.signal })
      .then(({ user: currentUser }) => {
        if (!controller.signal.aborted) {
          setUser(currentUser);
        }
      })
      .catch((error) => {
        if (error?.name === 'AbortError') return;
        if (error.status === 401 || error.status === 403) {
          clearStoredToken();
          setUser(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setStoredToken(result.token);
    setUser(result.user);
    setLoading(false);
    return result.user;
  }, []);

  const register = useCallback(async (details) => {
    const result = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(details),
    });
    setStoredToken(result.token);
    setUser(result.user);
    setLoading(false);
    return result.user;
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const result = await apiRequest('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      updateProfile,
      logout,
    }),
    [user, loading, login, register, updateProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
