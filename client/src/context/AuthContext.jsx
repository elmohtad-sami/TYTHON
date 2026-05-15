import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';

const AuthContext = createContext(null);

function readStoredAuth() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  return {
    token,
    user: user ? JSON.parse(user) : null,
  };
}

export function AuthProvider({ children }) {
  const [{ token, user }, setAuth] = useState(() => readStoredAuth());
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }

    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [token, user]);

  useEffect(() => {
    let isMounted = true;

    async function verifyToken() {
      if (!token) {
        setIsChecking(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        if (isMounted && response.data?.user) {
          setAuth({ token, user: response.data.user });
        }
      } catch (error) {
        if (isMounted) {
          console.warn('Token verification failed:', error.message);
          setAuth({ token: null, user: null });
        }
      } finally {
        if (isMounted) {
          setIsChecking(false);
        }
      }
    }

    verifyToken();

    return () => {
      isMounted = false;
    };
  }, []);

  const value = useMemo(() => ({
    token,
    user,
    isAuthenticated: Boolean(token),
    isChecking,
    login: ({ token: nextToken, user: nextUser }) => setAuth({ token: nextToken, user: nextUser }),
    logout: () => setAuth({ token: null, user: null }),
    checkAuth: async () => {
      try {
        const response = await api.get('/auth/me');
        if (response.data?.user) {
          setAuth({ token, user: response.data.user });
          return response.data.user;
        }
      } catch (error) {
        setAuth({ token: null, user: null });
        throw error;
      }
    },
  }), [token, user, isChecking]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}