import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ce_user') || 'null');
    } catch {
      return null;
    }
  });
  const [ready, setReady] = useState(false);

  const persist = (token, nextUser) => {
    if (token) localStorage.setItem('ce_token', token);
    if (nextUser) localStorage.setItem('ce_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem('ce_token');
    localStorage.removeItem('ce_user');
    setUser(null);
  };

  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('ce-logout', onLogout);
    const token = localStorage.getItem('ce_token');
    if (!token) {
      setReady(true);
      return () => window.removeEventListener('ce-logout', onLogout);
    }
    api
      .get('/auth/me')
      .then((res) => persist(token, res.data))
      .catch(() => logout())
      .finally(() => setReady(true));
    return () => window.removeEventListener('ce-logout', onLogout);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    persist(data.token, data.user);
    return data.user;
  };

  const adminLogin = async (email, password) => {
    const { data } = await api.post('/auth/admin/login', { email, password });
    persist(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    persist(data.token, data.user);
    return data.user;
  };

  const value = useMemo(
    () => ({ user, ready, login, adminLogin, register, logout, persist, setUser }),
    [user, ready]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
