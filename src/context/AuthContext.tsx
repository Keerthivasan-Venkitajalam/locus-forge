import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '@/lib/apiClient';

export interface User {
  id: string;
  name: string;
  email: string;
  plan: string;
  role: string;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  signup: (name: string, email: string, password: string) => Promise<void>;
  signin: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth from localStorage on mount
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('auth_token');
      if (savedToken) {
        try {
          apiClient.setAuthToken(savedToken);
          const response = await apiClient.get<{ user: User }>('/auth/me');
          setUser(response.user);
          setToken(savedToken);
        } catch (err) {
          localStorage.removeItem('auth_token');
          apiClient.clearAuthToken();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const signup = async (name: string, email: string, password: string) => {
    setError(null);
    try {
      const response = await apiClient.post<{ user: User; token: string }>(
        '/auth/signup',
        { name, email, password }
      );
      apiClient.setAuthToken(response.token);
      setUser(response.user);
      setToken(response.token);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Signup failed';
      setError(message);
      throw err;
    }
  };

  const signin = async (email: string, password: string) => {
    setError(null);
    try {
      const response = await apiClient.post<{ user: User; token: string }>(
        '/auth/signin',
        { email, password }
      );
      apiClient.setAuthToken(response.token);
      setUser(response.user);
      setToken(response.token);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Signin failed';
      setError(message);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    apiClient.clearAuthToken();
    setUser(null);
    setToken(null);
    setError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        signup,
        signin,
        logout,
        isAuthenticated: !!user && !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
