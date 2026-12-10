import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@/api/types';
import { apiClient, getAccessToken, setAccessToken } from '@/api/client';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  portals: string[];
  login: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [portals, setPortals] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserAndPortals = async () => {
    try {
      const me = await apiClient<any>('/api/v1/me');
      setUser({
        id: me.id,
        fullName: me.fullName,
        email: me.email,
        phone: me.phoneNumber,
        roles: me.roles || [],
      });

      const portalData = await apiClient<{ roles: string[]; portals: string[] }>('/api/v1/me/portals');
      setPortals(portalData.portals || []);
    } catch {
      setUser(null);
      setPortals([]);
      setAccessToken(null);
    }
  };

  useEffect(() => {
    // Attempt initial silent refresh
    apiClient('/api/v1/auth/refresh', { method: 'POST' })
      .then((data) => {
        setAccessToken(data.accessToken);
        return fetchUserAndPortals();
      })
      .catch(() => {
        // Not authenticated
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = async (token: string, user: User) => {
    setAccessToken(token);
    setUser(user);
    await fetchUserAndPortals();
  };

  const logout = async () => {
    try {
      await apiClient('/api/v1/auth/logout', { method: 'POST' });
    } catch {
      // ignore error
    } finally {
      setAccessToken(null);
      setUser(null);
      setPortals([]);
      window.location.href = '/login';
    }
  };

  const refreshUser = async () => {
    if (getAccessToken()) {
      await fetchUserAndPortals();
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, portals, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

