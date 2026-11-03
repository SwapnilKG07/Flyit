import React from 'react'
import { Button } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../hooks/useTheme'
import { Moon, Sun, Ticket, LogOut, LayoutDashboard, Search, User as UserIcon, ShieldCheck, MapPin } from 'lucide-react'
import FlyitLogo from '../ui/FlyitLogo'

const AppNavbar: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const displayName = user?.user?.fullName?.trim() || user?.user?.email?.split('@')[0];

  return (
    <nav className="h-16 w-full sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-outline-variant/30 shadow-xs">
      <div className="max-w-7xl mx-auto h-full w-full flex items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo - Left Side */}
        <div className="flex items-center cursor-pointer hover:opacity-90 transition-opacity shrink-0" onClick={() => navigate('/')}>
          <FlyitLogo size="md" />
        </div>

        {/* Dynamic Right Side */}
        <div className="flex justify-end items-center gap-1.5 sm:gap-2 md:gap-2.5 shrink-0 flex-nowrap">
        <button
          onClick={toggleTheme}
          className="p-1.5 sm:p-2 rounded-full text-tertiary hover:bg-surface-variant transition-colors flex items-center justify-center cursor-pointer"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
        </button>

        {isAuthenticated ? (
          <>
            {displayName && (
              <span className="text-sm font-medium text-tertiary hidden xl:inline-block mr-1">
                Welcome, {displayName}
              </span>
            )}
            <Button
              variant="secondary"
              className="font-bold rounded-md bg-surface-variant text-tertiary hover:bg-outline-variant/40 flex items-center gap-1.5 px-2.5 sm:px-3 h-8 sm:h-9 text-xs sm:text-sm cursor-pointer"
              onPress={() => navigate('/my-bookings')}
            >
              <Ticket className="w-4 h-4 text-primary shrink-0" />
              <span className="hidden sm:inline">My Bookings</span>
            </Button>
            <Button
              variant="secondary"
              className="font-bold rounded-md bg-surface-variant text-tertiary hover:bg-outline-variant/40 flex items-center gap-1.5 px-2.5 sm:px-3 h-8 sm:h-9 text-xs sm:text-sm cursor-pointer"
              onPress={() => navigate('/profile')}
            >
              <UserIcon className="w-4 h-4 text-primary shrink-0" />
              <span className="hidden sm:inline">Profile</span>
            </Button>
            {user?.user?.role === 'ROLE_AIRLINE_OWNER' && (
              <Button
                variant="secondary"
                className="font-bold rounded-md bg-surface-variant text-tertiary hover:bg-outline-variant/40 h-8 sm:h-9 px-2.5 sm:px-3 text-xs sm:text-sm cursor-pointer flex items-center gap-1.5"
                onPress={() => navigate('/admin/dashboard')}
              >
                <LayoutDashboard className="w-4 h-4 text-primary shrink-0 sm:hidden" />
                <span className="hidden sm:inline">Dashboard</span>
              </Button>
            )}
            {user?.user?.role === 'ROLE_SYSTEM_ADMIN' && (
              <>
                <Button
                  variant="secondary"
                  className="font-bold rounded-md bg-primary/10 text-primary hover:bg-primary/20 h-8 sm:h-9 px-2.5 sm:px-3 text-xs sm:text-sm cursor-pointer flex items-center gap-1.5"
                  onPress={() => navigate('/system/airlines')}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Airlines</span>
                </Button>
                <Button
                  variant="secondary"
                  className="font-bold rounded-md bg-primary/10 text-primary hover:bg-primary/20 h-8 sm:h-9 px-2.5 sm:px-3 text-xs sm:text-sm cursor-pointer flex items-center gap-1.5"
                  onPress={() => navigate('/system/locations')}
                >
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Locations</span>
                </Button>
              </>
            )}
            <Button
              variant="danger"
              className="font-bold rounded-md h-8 sm:h-9 px-2.5 sm:px-3 text-xs sm:text-sm cursor-pointer flex items-center gap-1.5"
              onPress={handleLogout}
            >
              <LogOut className="w-4 h-4 shrink-0 sm:hidden" />
              <span className="hidden sm:inline">Log Out</span>
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              className="font-semibold rounded-md bg-surface-variant text-tertiary hover:bg-outline-variant/40 h-8 sm:h-9 px-2 sm:px-3 text-xs sm:text-sm cursor-pointer flex items-center gap-1.5"
              onPress={() => navigate('/manage-booking')}
            >
              <Search className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="hidden sm:inline">Find Trip</span>
            </Button>
            <Button
              variant="secondary"
              className="font-bold rounded-md bg-surface-variant text-tertiary hover:bg-outline-variant/40 h-8 sm:h-9 px-2.5 sm:px-3 text-xs sm:text-sm"
              onPress={() => navigate('/login')}
            >
              Login
            </Button>
            <Button
              variant="primary"
              className="font-bold rounded-md bg-primary text-on-primary hover:bg-primary/90 h-8 sm:h-9 px-2.5 sm:px-3 text-xs sm:text-sm"
              onPress={() => navigate('/signup')}
            >
              Sign Up
            </Button>
          </>
        )}
      </div>
      </div>
    </nav>
  )
}

export default AppNavbar
