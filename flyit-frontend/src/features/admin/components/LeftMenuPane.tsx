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
    X,
    ShieldCheck,
    MapPin,
    Globe,
    PanelLeftClose,
    PanelLeftOpen
} from 'lucide-react';
import FlyitLogo from '../../../components/ui/FlyitLogo';

interface OptionType {
    label: string;
    icon: React.ReactNode;
    link: string;
    badge?: string;
}

interface LeftMenuPaneProps {
    onClose?: () => void;
    isCollapsed?: boolean;
    onToggleCollapse?: () => void;
}

const LeftMenuPane: React.FC<LeftMenuPaneProps> = ({ 
    onClose, 
    isCollapsed = false, 
    onToggleCollapse 
}) => {
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    const isSystemAdmin = user?.user?.role === 'ROLE_SYSTEM_ADMIN';

    // Airline Owner Navigation Options
    const ownerOptions: OptionType[] = [
        {
            label: 'Dashboard',
            icon: <LayoutDashboard className="w-5 h-5 shrink-0" />,
            link: ROUTES.OWNER_DASHBOARD
        },
        {
            label: 'Aircraft',
            icon: <Plane className="w-5 h-5 shrink-0" />,
            link: ROUTES.AIRCRAFT_MANAGEMENT
        },
        {
            label: 'Airlines',
            icon: <Building2 className="w-5 h-5 shrink-0" />,
            link: ROUTES.AIRLINE_DETAILS
        },
        {
            label: 'Operations',
            icon: <SlidersHorizontal className="w-5 h-5 shrink-0" />,
            link: ROUTES.AIRLINE_OPERATIONS
        }
    ];

    // System Admin Navigation Options
    const systemAdminOptions: OptionType[] = [
        {
            label: 'Airlines Governance',
            icon: <ShieldCheck className="w-5 h-5 shrink-0" />,
            link: ROUTES.SYSTEM_ADMIN,
        },
        {
            label: 'Locations & Routing',
            icon: <MapPin className="w-5 h-5 shrink-0" />,
            link: ROUTES.LOCATIONS_MANAGEMENT,
        }
    ];

    const currentOptions = isSystemAdmin ? systemAdminOptions : ownerOptions;

    const handleLogout = () => {
        logout();
        navigate('/');
        onClose?.();
    };

    const handleActionClick = () => {
        if (isSystemAdmin) {
            navigate(ROUTES.LOCATIONS_MANAGEMENT);
        } else {
            navigate(ROUTES.AIRLINE_OPERATIONS);
        }
        onClose?.();
    };

    return (
        <div 
            className={`flex flex-col h-full bg-surface select-none transition-all duration-300 ${
                isCollapsed ? 'p-2.5 items-center' : 'p-4'
            }`}
        >
            {/* Header: Logo & Collapse / Close Trigger */}
            {!isCollapsed ? (
                <div className="flex items-center justify-between mb-6 px-1 w-full">
                    <div 
                        onClick={() => { navigate('/'); onClose?.(); }} 
                        className="flex items-center cursor-pointer hover:opacity-90 transition-opacity"
                        title="Go to Flyit Home"
                    >
                        <FlyitLogo size="md" />
                    </div>

                    <div className="flex items-center gap-1">
                        {onToggleCollapse && (
                            <button 
                                type="button" 
                                onClick={onToggleCollapse} 
                                className="hidden lg:flex p-1.5 rounded-lg text-outline hover:text-foreground hover:bg-surface-variant transition-colors cursor-pointer"
                                title="Collapse sidebar"
                                aria-label="Collapse sidebar"
                            >
                                <PanelLeftClose className="w-5 h-5" />
                            </button>
                        )}
                        {onClose && (
                            <button 
                                type="button" 
                                onClick={onClose} 
                                className="p-1.5 rounded-lg text-outline hover:text-foreground hover:bg-surface-variant transition-colors lg:hidden cursor-pointer"
                                aria-label="Close navigation"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center gap-3 mb-6 w-full">
                    <div 
                        onClick={() => { navigate('/'); onClose?.(); }} 
                        className="cursor-pointer hover:opacity-90 transition-opacity flex items-center justify-center p-1"
                        title="Go to Flyit Home"
                    >
                        <FlyitLogo variant="emblem" size="md" />
                    </div>

                    {onToggleCollapse && (
                        <button 
                            type="button" 
                            onClick={onToggleCollapse} 
                            className="p-1.5 rounded-xl text-outline hover:text-foreground hover:bg-surface-variant transition-colors cursor-pointer"
                            title="Expand sidebar"
                            aria-label="Expand sidebar"
                        >
                            <PanelLeftOpen className="w-5 h-5" />
                        </button>
                    )}
                </div>
            )}

            {/* Prominent Action Button */}
            {!isCollapsed ? (
                <button
                    type="button"
                    onClick={handleActionClick}
                    className="w-full mb-6 py-2.5 px-4 rounded-xl text-on-primary font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 bg-primary hover:bg-primary/90"
                >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span className="truncate">{isSystemAdmin ? 'Add Airport / City' : 'New Flight'}</span>
                </button>
            ) : (
                <button
                    type="button"
                    onClick={handleActionClick}
                    title={isSystemAdmin ? 'Add Airport / City' : 'New Flight'}
                    aria-label={isSystemAdmin ? 'Add Airport / City' : 'New Flight'}
                    className="w-11 h-11 mb-6 rounded-xl text-on-primary font-bold shadow-md transition-all flex items-center justify-center cursor-pointer active:scale-95 bg-primary hover:bg-primary/90 shrink-0"
                >
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                </button>
            )}

            {/* Navigation Options */}
            <nav className={`flex flex-col gap-1.5 flex-1 ${isCollapsed ? 'items-center w-full' : ''}`}>
                {!isCollapsed ? (
                    <div className="text-[10px] font-bold uppercase tracking-wider text-outline px-3 mb-1">
                        {isSystemAdmin ? 'Platform Management' : 'Operations'}
                    </div>
                ) : (
                    <div className="w-8 border-b border-outline-variant/30 my-1 mb-2 shrink-0" />
                )}

                {currentOptions.map((item) => {
                    const isActive = location.pathname === item.link || location.pathname.startsWith(item.link + '/');

                    if (isCollapsed) {
                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => { navigate(item.link); onClose?.(); }}
                                title={item.label}
                                aria-label={item.label}
                                className={`w-11 h-11 rounded-xl transition-all flex items-center justify-center cursor-pointer shrink-0 relative ${
                                    isActive 
                                        ? 'bg-primary text-on-primary shadow-xs' 
                                        : 'text-outline hover:text-foreground hover:bg-surface-variant/60'
                                }`}
                            >
                                <span className={isActive ? 'text-on-primary' : 'text-primary'}>
                                    {item.icon}
                                </span>
                                {item.badge && (
                                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-surface" />
                                )}
                            </button>
                        );
                    }

                    return (
                        <button
                            key={item.label}
                            type="button"
                            onClick={() => { navigate(item.link); onClose?.(); }}
                            className={`w-full py-2.5 px-3.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-between cursor-pointer text-left ${
                                isActive 
                                    ? 'bg-primary text-on-primary font-bold shadow-xs' 
                                    : 'text-outline hover:text-foreground hover:bg-surface-variant/60'
                            }`}
                        >
                            <div className="flex items-center gap-3.5 min-w-0">
                                <span className={isActive ? 'text-on-primary' : 'text-primary'}>
                                    {item.icon}
                                </span>
                                <span className="truncate">{item.label}</span>
                            </div>
                            {item.badge && (
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                                    isActive ? 'bg-white/20 text-white' : 'bg-surface-variant text-tertiary'
                                }`}>
                                    {item.badge}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* Bottom Actions: Theme, Portal View, User & Logout */}
            <div className={`mt-auto pt-4 border-t border-outline-variant/30 flex flex-col gap-1 w-full ${
                isCollapsed ? 'items-center' : ''
            }`}>
                {/* Theme Toggle */}
                {!isCollapsed ? (
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-outline hover:text-foreground hover:bg-surface-variant/60 transition-colors flex items-center justify-between cursor-pointer"
                    >
                        <div className="flex items-center gap-2.5">
                            {isDark ? <Sun className="w-4 h-4 text-amber-500 shrink-0" /> : <Moon className="w-4 h-4 text-primary shrink-0" />}
                            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                        </div>
                        <span className="text-[10px] text-outline uppercase">{isDark ? 'Dark' : 'Light'}</span>
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={toggleTheme}
                        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        aria-label="Toggle theme"
                        className="w-11 h-11 rounded-xl text-outline hover:text-foreground hover:bg-surface-variant/60 transition-colors flex items-center justify-center cursor-pointer shrink-0"
                    >
                        {isDark ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-primary" />}
                    </button>
                )}

                {/* Public Flight Search Shortcut */}
                {!isCollapsed ? (
                    <button
                        type="button"
                        onClick={() => { navigate('/'); onClose?.(); }}
                        className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-outline hover:text-foreground hover:bg-surface-variant/60 transition-colors flex items-center gap-2.5 cursor-pointer"
                    >
                        <Globe className="w-4 h-4 text-outline shrink-0" />
                        <span className="truncate">Public Booking Site</span>
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={() => { navigate('/'); onClose?.(); }}
                        title="Public Booking Site"
                        aria-label="Public Booking Site"
                        className="w-11 h-11 rounded-xl text-outline hover:text-foreground hover:bg-surface-variant/60 transition-colors flex items-center justify-center cursor-pointer shrink-0"
                    >
                        <Globe className="w-5 h-5 text-outline" />
                    </button>
                )}

                {/* Settings Shortcut (for Owner) */}
                {!isSystemAdmin && (
                    !isCollapsed ? (
                        <button
                            type="button"
                            onClick={() => { navigate(ROUTES.AIRLINE_DETAILS); onClose?.(); }}
                            className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-outline hover:text-foreground hover:bg-surface-variant/60 transition-colors flex items-center gap-2.5 cursor-pointer"
                        >
                            <Settings className="w-4 h-4 text-outline shrink-0" />
                            <span className="truncate">Airline Settings</span>
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => { navigate(ROUTES.AIRLINE_DETAILS); onClose?.(); }}
                            title="Airline Settings"
                            aria-label="Airline Settings"
                            className="w-11 h-11 rounded-xl text-outline hover:text-foreground hover:bg-surface-variant/60 transition-colors flex items-center justify-center cursor-pointer shrink-0"
                        >
                            <Settings className="w-5 h-5 text-outline" />
                        </button>
                    )
                )}

                {/* Logout */}
                {!isCollapsed ? (
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-danger hover:bg-danger/10 transition-colors flex items-center gap-2.5 cursor-pointer"
                    >
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span>Logout</span>
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Logout"
                        aria-label="Logout"
                        className="w-11 h-11 rounded-xl text-danger hover:bg-danger/10 transition-colors flex items-center justify-center cursor-pointer shrink-0"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                )}

                {/* User Info Capsule */}
                {!isCollapsed ? (
                    <div className="mt-2 p-2.5 rounded-xl bg-surface-variant/50 border border-outline-variant/20 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 text-on-primary bg-primary">
                            {user?.user?.fullName?.charAt(0) || user?.user?.email?.charAt(0)?.toUpperCase() || 'A'}
                        </div>
                        <div className="min-w-0 flex-1">
                            <span className="text-xs font-bold text-foreground block truncate">
                                {user?.user?.fullName || (isSystemAdmin ? 'System Administrator' : 'Admin User')}
                            </span>
                            <span className="text-[10px] text-outline block truncate">
                                {user?.user?.email || (isSystemAdmin ? 'root@flyit.com' : 'admin@flyit.com')}
                            </span>
                        </div>
                    </div>
                ) : (
                    <div 
                        className="mt-2 w-10 h-10 rounded-full font-bold text-xs flex items-center justify-center shrink-0 text-on-primary bg-primary cursor-default shadow-xs"
                        title={`${user?.user?.fullName || (isSystemAdmin ? 'System Administrator' : 'Admin User')} (${user?.user?.email || ''})`}
                    >
                        {user?.user?.fullName?.charAt(0) || user?.user?.email?.charAt(0)?.toUpperCase() || 'A'}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeftMenuPane;
