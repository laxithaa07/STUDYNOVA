import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loginUser, registerUser, fetchCurrentUser, updateUserProfile } from '../services/authService.js';
import { tokenStore, setUnauthorizedHandler } from '../services/api.js';

const AuthContext = createContext(null);

/**
 * status:
 *  - "loading" : checking a saved token with the server (prevents a flash of the login page on refresh)
 *  - "authed"  : logged in
 *  - "guest"   : no valid login
 *  - "error"   : a token exists but the server could not be reached (we do NOT log the user out)
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(tokenStore.get() ? 'loading' : 'guest');
  const [error, setError] = useState('');

  const restore = useCallback(async () => {
    if (!tokenStore.get()) {
      setStatus('guest');
      return;
    }
    setStatus('loading');
    setError('');
    try {
      const res = await fetchCurrentUser();
      setUser(res.data.user);
      setStatus('authed');
    } catch (err) {
      if (err.status === 401) {
        tokenStore.clear();
        setUser(null);
        setStatus('guest');
      } else {
        setError(err.message);
        setStatus('error');
      }
    }
  }, []);

  useEffect(() => {
    restore();
  }, [restore]);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus('guest');
  }, []);

  // If any API call comes back 401 (expired token) the user is logged out everywhere.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const finishAuth = (res) => {
    tokenStore.set(res.data.token);
    setUser(res.data.user);
    setStatus('authed');
    return res.data.user;
  };

  const login = useCallback(async (form) => finishAuth(await loginUser(form)), []);
  const register = useCallback(async (form) => finishAuth(await registerUser(form)), []);
  const updateProfile = useCallback(async (profile) => {
    const res = await updateUserProfile(profile);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const value = useMemo(() => ({ user, status, error, login, register, updateProfile, logout, retry: restore }), [user, status, error, login, register, updateProfile, logout, restore]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
