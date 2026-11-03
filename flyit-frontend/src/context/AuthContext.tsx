import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { AuthResponse } from '../types';
import { jwtDecode } from 'jwt-decode';

interface AuthContextType {
     user: AuthResponse | null;
     isAuthenticated: boolean;
     login: (userData: AuthResponse) => void;
     logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isTokenValid = (token: string | null): boolean => {
     if (!token) return false;
     try {
          const decoded = jwtDecode(token);
          if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
               return false;
          }
          return true;
     } catch {
          return false;
     }
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
     const [user, setUser] = useState<AuthResponse | null>(() => {
          const stored = localStorage.getItem('auth_user');
          const token = localStorage.getItem('jwt_token');
          if (stored && token && isTokenValid(token)) {
               try {
                    const parsed = JSON.parse(stored);
                    if (parsed && parsed.user) {
                         return parsed;
                    }
               } catch {
                    // Invalid JSON
               }
          }
          localStorage.removeItem('auth_user');
          localStorage.removeItem('jwt_token');
          return null;
     });

     const logout = useCallback(() => {
          setUser(null);
          localStorage.removeItem('auth_user');
          localStorage.removeItem('jwt_token');
     }, []);

     const login = useCallback((userData: AuthResponse) => {
          setUser(userData);
          localStorage.setItem('auth_user', JSON.stringify(userData));
          localStorage.setItem('jwt_token', userData.jwt);
     }, []);

     // Check token expiry periodically and on tab focus
     useEffect(() => {
          const verifyAuth = () => {
               const token = localStorage.getItem('jwt_token');
               if (token && !isTokenValid(token)) {
                    logout();
               }
          };

          // Check every 30 seconds
          const interval = setInterval(verifyAuth, 30000);

          // Check on window focus and storage change across tabs
          window.addEventListener('focus', verifyAuth);
          const handleStorage = (e: StorageEvent) => {
               if (e.key === 'jwt_token' || e.key === 'auth_user') {
                    if (!e.newValue) {
                         setUser(null);
                    } else if (e.key === 'auth_user') {
                         try {
                              setUser(JSON.parse(e.newValue));
                         } catch {
                              setUser(null);
                         }
                    }
               }
          };
          window.addEventListener('storage', handleStorage);

          return () => {
               clearInterval(interval);
               window.removeEventListener('focus', verifyAuth);
               window.removeEventListener('storage', handleStorage);
          };
     }, [logout]);

     const isAuthenticated = Boolean(user && user.user && user.jwt && isTokenValid(user.jwt));

     return (
          <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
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
