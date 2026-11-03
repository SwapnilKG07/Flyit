import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { ROUTES } from '../../../routing/constants';
import { useTheme } from '../../../hooks/useTheme';
import { 
    LayoutDashboard, 
    Plane, 
    Building2, 
    SlidersHorizontal, 
    Plus, 
    Settings, 
    LogOut, 
    Sun, 
    Moon, 
    X 
} from 'lucide-react';
import FlyitLogo from '../../../components/ui/FlyitLogo';

interface OptionType {
    label: string;
    icon: React.ReactNode;
    link: string;
}

interface LeftMenuPaneProps {
    onClose?: () => void;
}

const LeftMenuPane: React.FC<LeftMenuPaneProps> = ({ onClose }) => {
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    const options: OptionType[] = [
        {
            label: 'Dashboard',
            icon: <LayoutDashboard className="w-5 h-5" />,
            link: ROUTES.OWNER_DASHBOARD
        },
        {
            label: 'Aircraft',
            icon: <Plane className="w-5 h-5" />,
            link: ROUTES.AIRCRAFT_MANAGEMENT
        },
        {
            label: 'Airlines',
            icon: <Building2 className="w-5 h-5" />,
            link: ROUTES.AIRLINE_DETAILS
        },
        {
            label: 'Operations',
            icon: <SlidersHorizontal className="w-5 h-5" />,
            link: ROUTES.AIRLINE_OPERATIONS
        }
    ];

    const handleLogout = () => {
        logout();
        navigate('/');
        onClose?.();
    };

    return (
        <div className="flex flex-col p-4 h-full bg-surface border-r border-outline-variant/30 select-none">
            {/* Header: Logo & Portal Identity */}
            <div className="flex items-center justify-between mb-5">
                <div 
                    onClick={() => { navigate('/'); onClose?.(); }} 
                    className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity"
                >
                    <FlyitLogo size="sm" />
                    <div>
                        <span className="text-xs font-bold text-foreground block leading-tight">Admin Portal</span>
                        <span className="text-[10px] text-outline block leading-tight">Management Console</span>
                    </div>
                </div>

                {onClose && (
                    <button 
                        type="button" 
                        onClick={onClose} 
                        className="p-1.5 rounded-lg text-outline hover:text-foreground hover:bg-surface-variant transition-colors lg:hidden cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            {/* Prominent Action Button: + New Flight */}
            <button
                type="button"
                onClick={() => { navigate(ROUTES.AIRLINE_OPERATIONS); onClose?.(); }}
                className="w-full mb-6 py-2.5 px-4 rounded-xl bg-primary text-on-primary font-bold text-sm shadow-md hover:bg-primary/90 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>New Flight</span>
            </button>

            {/* Navigation Options */}
            <nav className="flex flex-col gap-1.5 flex-1">
                {options.map((item) => {
                    const isActive = location.pathname === item.link || location.pathname.startsWith(item.link + '/');

                    return (
                        <button
                            key={item.label}
                            type="button"
                            onClick={() => { navigate(item.link); onClose?.(); }}
                            className={`w-full py-2.5 px-3.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-3.5 cursor-pointer text-left ${
                                isActive 
                                    ? 'bg-primary text-on-primary font-bold shadow-xs' 
                                    : 'text-outline hover:text-foreground hover:bg-surface-variant/60'
                            }`}
                        >
                            <span className={isActive ? 'text-on-primary' : 'text-primary'}>
                                {item.icon}
                            </span>
                            <span>{item.label}</span>
                        </button>
                    );
                })}
            </nav>

            {/* Bottom Actions: Theme, Settings, User & Logout */}
            <div className="mt-auto pt-4 border-t border-outline-variant/30 flex flex-col gap-1">
                {/* Theme Toggle */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-outline hover:text-foreground hover:bg-surface-variant/60 transition-colors flex items-center justify-between cursor-pointer"
                >
                    <div className="flex items-center gap-2.5">
                        {isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-primary" />}
                        <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                    </div>
                    <span className="text-[10px] text-outline uppercase">{isDark ? 'Dark' : 'Light'}</span>
                </button>

                {/* Settings Shortcut */}
                <button
                    type="button"
                    onClick={() => { navigate(ROUTES.AIRLINE_DETAILS); onClose?.(); }}
                    className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-outline hover:text-foreground hover:bg-surface-variant/60 transition-colors flex items-center gap-2.5 cursor-pointer"
                >
                    <Settings className="w-4 h-4 text-outline" />
                    <span>Settings</span>
                </button>

                {/* Logout */}
                <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-danger hover:bg-danger/10 transition-colors flex items-center gap-2.5 cursor-pointer"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                </button>

                {/* User Info Capsule */}
                <div className="mt-2 p-2.5 rounded-xl bg-surface-variant/50 border border-outline-variant/20 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary text-on-primary font-bold text-xs flex items-center justify-center shrink-0">
                        {user?.user?.fullName?.charAt(0) || 'A'}
                    </div>
                    <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-foreground block truncate">
                            {user?.user?.fullName || 'Admin User'}
                        </span>
                        <span className="text-[10px] text-outline block truncate">
                            {user?.user?.email || 'admin@flyit.com'}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LeftMenuPane;
