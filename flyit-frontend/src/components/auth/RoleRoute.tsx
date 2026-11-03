import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../routing/constants';
import type { UserRole } from '../../types';

interface RoleRouteProps {
     allowedRole: UserRole;
}

export const RoleRoute: React.FC<RoleRouteProps> = ({ allowedRole }) => {
     const { user, isAuthenticated } = useAuth();
     const location = useLocation();

     // Fallback: If not logged in at all, kick to login with return redirect
     if (!isAuthenticated || !user) {
          const returnUrl = encodeURIComponent(location.pathname + location.search);
          return <Navigate to={`${ROUTES.LOGIN}?redirect=${returnUrl}`} replace />;
     }

     // If they are logged in but have the WRONG role, kick them back to the home page
     if (user.user.role !== allowedRole) {
          return <Navigate to={ROUTES.HOME} replace />;
     }

     // They passed all checks! Render the requested page.
     return <Outlet />;
};