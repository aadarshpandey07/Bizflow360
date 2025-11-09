import { useEffect, useState, useCallback } from 'react';
import { authApi } from './api.js';

// Lightweight custom hook store (can migrate to Zustand later)
export function useAuth() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('bf_token'));
  const [loading, setLoading] = useState(!!token);

  useEffect(() => {
    let active = true;
    if (token) {
      authApi.me(token).then(d => {
        if (active) setUser(d.user);
      }).catch(() => {
        if (active) { setToken(null); localStorage.removeItem('bf_token'); }
      }).finally(() => { if (active) setLoading(false); });
    } else {
      setLoading(false);
    }
    return () => { active = false; };
  }, [token]);

  const login = useCallback(async (email, password) => {
    const { token: t, user: u } = await authApi.login(email, password);
    setToken(t); localStorage.setItem('bf_token', t); setUser(u); return u;
  }, []);

  const register = useCallback(async (payload) => {
    const { token: t, user: u } = await authApi.register(payload);
    setToken(t); localStorage.setItem('bf_token', t); setUser(u); return u;
  }, []);

  const logout = useCallback(() => {
    setUser(null); setToken(null); localStorage.removeItem('bf_token');
  }, []);

  return { user, token, loading, login, register, logout, authenticated: !!user };
}
