import React from 'react'
import { Button } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const AppNavbar: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="h-16 w-full flex items-center px-4 md:px-margin-desktop sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-outline-variant/30 shadow-sm">
      {/* Brand Logo - Left Side */}
      <div className="flex items-center cursor-pointer" onClick={() => navigate('/')}>
        <span className="font-serif text-2xl text-primary mr-2">
          ✈
        </span>
        <span className="font-serif text-2xl font-bold text-primary tracking-widest italic">
          Flyit
        </span>
      </div>

      {/* Dynamic Right Side */}
      <div className="flex-1 flex justify-end items-center gap-2 md:gap-4">
        {isAuthenticated ? (
          <>
            <span className="text-sm font-medium text-tertiary hidden md:inline-block mr-2">
              Welcome, {user?.user?.fullName}
            </span>
            {user?.user?.role === 'ROLE_AIRLINE_OWNER' && (
              <Button
                variant="secondary"
                className="font-bold rounded-md"
                onPress={() => navigate('/admin/dashboard')}
              >
                Dashboard
              </Button>
            )}
            <Button
              variant="danger"
              className="font-bold rounded-md"
              onPress={handleLogout}
            >
              Log Out
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              className="font-bold rounded-md"
              onPress={() => navigate('/login')}
            >
              Login
            </Button>
            <Button
              variant="primary"
              className="font-bold rounded-md"
              onPress={() => navigate('/signup')}
            >
              Sign Up
            </Button>
          </>
        )}
      </div>
    </nav>
  )
}

export default AppNavbar