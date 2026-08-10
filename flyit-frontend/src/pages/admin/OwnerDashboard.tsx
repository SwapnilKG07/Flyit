import React from 'react';
import { Typography, Button } from '@heroui/react';
import { useAuth } from '../../context/AuthContext';
import AppNavbar from '../../components/layout/AppNavbar';

const OwnerDashboard: React.FC = () => {
     const { user, logout } = useAuth();

     return (
          <div>
               <AppNavbar />
               <div className="p-10 max-w-container-max mx-auto">
                    <Typography type="h1" className="text-primary mb-4">Airline Owner Dashboard</Typography>
                    <Typography type="body" className="text-tertiary text-xl mb-8">
                         Welcome back, {user?.user?.fullName}! You have full administrative access.
                    </Typography>

                    <Button variant="ghost" onPress={logout}>
                         Log Out
                    </Button>
               </div>
          </div>
     );
};

export default OwnerDashboard;