import React, { createContext, useContext, useState, type ReactNode } from 'react';
import type { AuthResponse } from '../types';


interface AuthContextType {
     user: AuthResponse | null;
     isAuthenticated: boolean;
     login: (userData: AuthResponse) => void;
     logout: () => void;
}


const AuthContext = createContext<AuthContextType | undefined>(undefined);



export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
     const [user, setUser] = useState<AuthResponse | null>(() => {
          const stored = localStorage.getItem('auth_user');
          return stored ? JSON.parse(stored) : null;
     });

     const login = (userData: AuthResponse) => {
          setUser(userData);
          localStorage.setItem('auth_user', JSON.stringify(userData));
          localStorage.setItem('jwt_token', userData.jwt);
     };

     const logout = () => {
          setUser(null);
          localStorage.removeItem('auth_user');
          localStorage.removeItem('jwt_token');
     };
     return (
          <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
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
