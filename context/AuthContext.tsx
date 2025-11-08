
import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import type { User } from '../types';
import { apiService } from '../services/apiService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (mobileNumber: string, pin: string) => Promise<boolean>;
  logout: () => void;
  register: (mobileNumber: string, pin: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check for a logged-in user in session storage on initial load
    const storedUser = sessionStorage.getItem('currentUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = useCallback(async (mobileNumber: string, pin: string): Promise<boolean> => {
    const loggedInUser = await apiService.login(mobileNumber, pin);
    if (loggedInUser) {
      setUser(loggedInUser);
      sessionStorage.setItem('currentUser', JSON.stringify(loggedInUser));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem('currentUser');
  }, []);

  const register = useCallback(async (mobileNumber: string, pin: string): Promise<boolean> => {
    const newUser = await apiService.register(mobileNumber, pin);
    if (newUser) {
        // Automatically log in after successful registration
        return await login(mobileNumber, pin);
    }
    return false;
  }, [login]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};