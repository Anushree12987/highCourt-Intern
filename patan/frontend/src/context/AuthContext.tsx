import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, checkBackendHealth, getLocalData, logOfflineActivity } from '../services/api';

interface User {
  _id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  department: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isOffline: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  refreshHealth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isOffline, setIsOffline] = useState<boolean>(false);

  const refreshHealth = async () => {
    const isOnline = await checkBackendHealth();
    setIsOffline(!isOnline);
  };

  useEffect(() => {
    const bootstrapAuth = async () => {
      // 1. Check health
      const isOnline = await checkBackendHealth();
      setIsOffline(!isOnline);

      // 2. Fetch stored session
      const storedToken = localStorage.getItem('hc_token');
      const storedUser = localStorage.getItem('hc_user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
      setLoading(false);
    };
    bootstrapAuth();
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    setLoading(true);
    try {
      // Try online first if not flagged offline
      if (!isOffline) {
        try {
          const res = await api.post('/auth/login', { username, password });
          const { token: receivedToken, ...userData } = res.data;
          
          localStorage.setItem('hc_token', receivedToken);
          localStorage.setItem('hc_user', JSON.stringify(userData));
          
          setToken(receivedToken);
          setUser(userData);
          setLoading(false);
          return true;
        } catch (err: any) {
          // If server was unreachable, fall back to offline
          if (!err.response) {
            setIsOffline(true);
          } else {
            setLoading(false);
            throw err; // Incorrect password error
          }
        }
      }

      // Offline Mock Login Logic
      const mockUsers = getLocalData('mock_users');
      // Passwords are username + '123' or 'it1234' / 'reg1234' for simplicity in mock
      const match = mockUsers.find(
        (u) => 
          u.username === username && 
          (password === username + '123' || 
           (username === 'itofficer' && password === 'it1234') ||
           (username === 'registrar' && password === 'reg1234'))
      );

      if (match) {
        const dummyToken = `mock-jwt-token-for-${match.username}`;
        const userData = {
          _id: match.id || match._id,
          username: match.username,
          email: match.email,
          fullName: match.fullName,
          role: match.role,
          department: match.department
        };

        localStorage.setItem('hc_token', dummyToken);
        localStorage.setItem('hc_user', JSON.stringify(userData));
        
        setToken(dummyToken);
        setUser(userData);
        logOfflineActivity('User Login', 'Logged in successfully in Mock/Demo Mode.');
        setLoading(false);
        return true;
      } else {
        setLoading(false);
        return false;
      }
    } catch (error) {
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    if (isOffline) {
      logOfflineActivity('User Logout', 'Logged out of systems.');
    } else {
      // Best effort log
      api.post('/auth/logout').catch(() => {});
    }
    localStorage.removeItem('hc_token');
    localStorage.removeItem('hc_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, isOffline, login, logout, refreshHealth }}>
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
