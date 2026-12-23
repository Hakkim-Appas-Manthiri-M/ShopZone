import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('shopzone_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('shopzone_token')));

  const persist = (token, userData) => {
    if (token) localStorage.setItem('shopzone_token', token);
    if (userData) localStorage.setItem('shopzone_user', JSON.stringify(userData));
    setUser(userData);
  };

  useEffect(() => {
    const token = localStorage.getItem('shopzone_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem('shopzone_user', JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem('shopzone_token');
        localStorage.removeItem('shopzone_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    persist(data.token, data.user);
    return data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    persist(data.token, data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('shopzone_token');
    localStorage.removeItem('shopzone_user');
    setUser(null);
  }, []);

  const updateUser = useCallback((updated) => {
    setUser(updated);
    localStorage.setItem('shopzone_user', JSON.stringify(updated));
  }, []);

  const toggleWishlist = useCallback(
    async (productId) => {
      const { data } = await api.post(`/auth/wishlist/${productId}`);
      setUser((prev) => {
        if (!prev) return prev;
        const next = { ...prev, wishlist: data.wishlist };
        localStorage.setItem('shopzone_user', JSON.stringify(next));
        return next;
      });
      return data.added;
    },
    []
  );

  const isWishlisted = useCallback(
    (productId) => Boolean(user?.wishlist?.some((id) => (id?._id || id) === productId)),
    [user]
  );

  const isAdmin = Boolean(user && user.role === 'admin');

  return (
    <AuthContext.Provider
      value={{ user, loading, isAdmin, login, register, logout, updateUser, toggleWishlist, isWishlisted }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
