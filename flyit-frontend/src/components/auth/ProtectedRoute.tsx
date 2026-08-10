import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../routing/constants';

export const ProtectedRoute: React.FC = () => {
     const { isAuthenticated } = useAuth();

     // If they aren't logged in, redirect them to the Login page.
     if (!isAuthenticated) {
          return <Navigate to={ROUTES.LOGIN} replace />;
     }

     return <Outlet />;
};