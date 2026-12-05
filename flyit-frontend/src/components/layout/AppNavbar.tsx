import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@heroui/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';
import { 
  Moon, 
  Sun, 
  Ticket, 
  LogOut, 
  LayoutDashboard, 
  Search, 
  User as UserIcon, 
  ShieldCheck, 
  Menu,
  Plane,
  ChevronRight
} from 'lucide-react';
import FlyitLogo from '../ui/FlyitLogo';
import { ROUTES } from '../../routing/constants';

const AppNavbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside or escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen]);

  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout();
    navigate('/');
  };

  const handleNav = (path: string) => {
    setIsDropdownOpen(false);
    navigate(path);
  };

  const userInitial = user?.user?.fullName?.trim()?.charAt(0)?.toUpperCase() 
    || user?.user?.email?.trim()?.charAt(0)?.toUpperCase() 
    || 'U';

  const roleName = user?.user?.role === 'ROLE_SYSTEM_ADMIN'
    ? 'System Administrator'
    : user?.user?.role === 'ROLE_AIRLINE_OWNER'
    ? 'Airline Operator'
    : 'Traveler';

  const isRoleAdmin = user?.user?.role === 'ROLE_SYSTEM_ADMIN';
  const isRoleOwner = user?.user?.role === 'ROLE_AIRLINE_OWNER';

  return (
    <nav className="h-16 w-full sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-outline-variant/30 shadow-xs transition-colors print:hidden">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Left Side: Brand Logo */}
        <div 
          className="flex items-center cursor-pointer hover:opacity-90 transition-opacity shrink-0" 
          onClick={() => navigate('/')}
        >
          <FlyitLogo size="md" />
        </div>

        {/* Center Nav: Minimalist Travel-First Links (Desktop) */}
        <div className="hidden md:flex items-center gap-1 bg-surface-variant/40 border border-outline-variant/20 rounded-full px-2 py-1">
          <button
            type="button"
            onClick={() => navigate('/')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              location.pathname === '/' 
                ? 'bg-surface text-primary shadow-xs font-bold' 
                : 'text-tertiary hover:text-foreground'
            }`}
          >
            <Plane className="w-3.5 h-3.5" />
            <span>Search Flights</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/manage-booking')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              location.pathname === '/manage-booking' 
                ? 'bg-surface text-primary shadow-xs font-bold' 
                : 'text-tertiary hover:text-foreground'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Find Trip</span>
          </button>

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => navigate('/my-bookings')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                location.pathname === '/my-bookings' 
                  ? 'bg-surface text-primary shadow-xs font-bold' 
                  : 'text-tertiary hover:text-foreground'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>My Bookings</span>
            </button>
          )}
        </div>

        {/* Right Side: Theme Toggle & Airbnb-style Account Control */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Quick Theme Toggle Icon */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-full text-tertiary hover:text-foreground hover:bg-surface-variant transition-colors flex items-center justify-center cursor-pointer"
            aria-label="Toggle theme"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-primary" />}
          </button>

          {isAuthenticated ? (
            /* Authenticated: Clean Airbnb-style Profile Capsule & Dropdown */
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2.5 pl-3 pr-1.5 py-1.5 rounded-full border border-outline-variant/40 bg-surface hover:shadow-md hover:border-outline-variant/80 transition-all cursor-pointer select-none"
                aria-expanded={isDropdownOpen}
                aria-haspopup="true"
                aria-label="User menu"
              >
                <Menu className="w-4 h-4 text-tertiary" />
                <div className="w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center text-on-primary shadow-xs bg-primary">
                  {userInitial}
                </div>
              </button>

              {/* Floating Profile Dropdown Card */}
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-surface border border-outline-variant/30 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  {/* User Profile Header */}
                  <div className="p-3 bg-surface-variant/50 rounded-xl mb-1.5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full font-bold text-sm flex items-center justify-center text-on-primary shrink-0 bg-primary">
                      {userInitial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-foreground truncate">
                        {user?.user?.fullName || 'Flyit Traveler'}
                      </p>
                      <p className="text-xs text-tertiary truncate">
                        {user?.user?.email}
                      </p>
                      <div className="mt-1">
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isRoleAdmin 
                            ? 'bg-primary/10 text-primary border border-primary/30' 
                            : isRoleOwner 
                            ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30' 
                            : 'bg-primary/10 text-primary border border-primary/30'
                        }`}>
                          {roleName}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Role-Specific Portal Links */}
                  {isRoleAdmin && (
                    <div className="mb-1">
                      <button
                        type="button"
                        onClick={() => handleNav(ROUTES.SYSTEM_ADMIN)}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-primary/10 transition-colors text-left cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-foreground block group-hover:text-primary transition-colors">
                              System Admin Console
                            </span>
                            <span className="text-[10px] text-tertiary block">
                              Governance &amp; Locations
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-tertiary group-hover:text-primary transition-colors" />
                      </button>
                    </div>
                  )}

                  {isRoleOwner && (
                    <div className="mb-1">
                      <button
                        type="button"
                        onClick={() => handleNav(ROUTES.OWNER_DASHBOARD)}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-purple-500/10 transition-colors text-left cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                            <LayoutDashboard className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-foreground block group-hover:text-purple-600 transition-colors">
                              Airline Operator Portal
                            </span>
                            <span className="text-[10px] text-tertiary block">
                              Fleet, Flights &amp; Bookings
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-tertiary group-hover:text-purple-600 transition-colors" />
                      </button>
                    </div>
                  )}

                  {/* General Menu Items */}
                  <div className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => handleNav('/my-bookings')}
                      className="w-full flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-medium text-foreground hover:bg-surface-variant transition-colors text-left cursor-pointer"
                    >
                      <Ticket className="w-4 h-4 text-primary" />
                      <span>My Bookings</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNav('/profile')}
                      className="w-full flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-medium text-foreground hover:bg-surface-variant transition-colors text-left cursor-pointer"
                    >
                      <UserIcon className="w-4 h-4 text-primary" />
                      <span>Account Profile</span>
                    </button>
                  </div>

                  <div className="my-1.5 border-t border-outline-variant/30" />

                  {/* Logout Button */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-semibold text-danger hover:bg-danger/10 transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Unauthenticated: Modern Clean Action Buttons */
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                className="font-semibold rounded-full bg-surface-variant/80 text-foreground hover:bg-surface-variant h-9 px-4 text-xs sm:text-sm cursor-pointer border border-outline-variant/30"
                onPress={() => navigate('/login')}
              >
                Sign In
              </Button>
              <Button
                variant="primary"
                className="font-bold rounded-full bg-primary text-on-primary hover:bg-primary/90 h-9 px-4 text-xs sm:text-sm cursor-pointer shadow-xs"
                onPress={() => navigate('/signup')}
              >
                Sign Up
              </Button>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
};

export default AppNavbar;
