import React, { useEffect, useState } from 'react';
import AppNavbar from '../../components/layout/AppNavbar';
import { useAuth } from '../../context/AuthContext';
import { userApi } from '../../api/userApi';
import { bookingApi } from '../../api/bookingApi';
import type { User, BookingResponse } from '../../types';
import { Button, Card, Typography } from '@heroui/react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../routing/constants';
import { 
    User as UserIcon, 
    Mail, 
    Phone, 
    ShieldCheck, 
    Ticket, 
    Calendar, 
    Plane, 
    Clock, 
    LogOut, 
    RefreshCw, 
    Search,
    Award
} from 'lucide-react';
import toast from 'react-hot-toast';

const Profile: React.FC = () => {
    const { user: authState, logout } = useAuth();
    const navigate = useNavigate();

    const [profile, setProfile] = useState<User | null>(authState?.user ?? null);
    const [bookings, setBookings] = useState<BookingResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);

    const loadProfileData = async () => {
        try {
            const [profileRes, bookingsRes] = await Promise.allSettled([
                userApi.getProfile(),
                bookingApi.getMyBookings()
            ]);

            if (profileRes.status === 'fulfilled') {
                setProfile(profileRes.value);
            } else if (authState?.user) {
                setProfile(authState.user);
            }

            if (bookingsRes.status === 'fulfilled') {
                setBookings(bookingsRes.value);
            }
        } catch {
            toast.error('Failed to load profile details.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (!authState) {
            navigate(`${ROUTES.LOGIN}?redirect=${encodeURIComponent(ROUTES.PROFILE)}`);
            return;
        }
        loadProfileData();
    }, [authState]);

    const handleRefresh = () => {
        setRefreshing(true);
        loadProfileData();
        toast.success('Profile refreshed');
    };

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate(ROUTES.HOME);
    };

    const upcomingBookingsCount = bookings.filter(b => {
        if (!b.flightInstance?.departureDateTime) return false;
        return new Date(b.flightInstance.departureDateTime).getTime() >= Date.now();
    }).length;

    const roleDisplayName = (role?: string) => {
        switch (role) {
            case 'ROLE_SYSTEM_ADMIN':
                return 'System Administrator';
            case 'ROLE_AIRLINE_OWNER':
                return 'Airline Operator';
            default:
                return 'Frequent Flyer';
        }
    };

    const roleBadgeColor = (role?: string) => {
        switch (role) {
            case 'ROLE_SYSTEM_ADMIN':
                return 'bg-danger/10 text-danger border-danger/30';
            case 'ROLE_AIRLINE_OWNER':
                return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30';
            default:
                return 'bg-primary/10 text-primary border-primary/30';
        }
    };

    const initials = (name?: string) => {
        if (!name) return 'FL';
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
    };

    return (
        <div className="min-h-screen bg-background pb-20">
            <AppNavbar />

            <main className="w-full max-w-5xl mx-auto px-4 md:px-margin-desktop pt-8">
                {/* Header Title */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <Typography type="h1" className="text-3xl font-extrabold tracking-tight">
                            Account Profile
                        </Typography>
                        <Typography type="body" className="text-outline text-sm mt-1">
                            Manage your personal details, membership credentials, and flight preferences.
                        </Typography>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="secondary"
                            className="font-bold text-xs h-9 px-3 rounded-lg bg-surface border border-outline-variant/40 hover:bg-surface-variant flex items-center gap-1.5 cursor-pointer"
                            onPress={handleRefresh}
                            isDisabled={refreshing}
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                            <span>Refresh</span>
                        </Button>
                        <Button
                            variant="danger"
                            className="font-bold text-xs h-9 px-3 rounded-lg flex items-center gap-1.5 cursor-pointer"
                            onPress={handleLogout}
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Log Out</span>
                        </Button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-outline text-sm font-medium">Loading profile credentials...</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-8">
                        {/* Hero Membership Card */}
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary-dark to-slate-900 text-on-primary p-6 sm:p-8 md:p-10 shadow-xl">
                            {/* Aerodynamic decorative background rings */}
                            <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />
                            <div className="absolute right-32 -bottom-20 w-80 h-80 rounded-full bg-primary/20 blur-3xl pointer-events-none" />

                            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                <div className="flex items-center gap-5">
                                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-2xl sm:text-3xl font-black tracking-wider shadow-inner">
                                        {initials(profile?.fullName)}
                                    </div>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                                                {profile?.fullName || 'Flyit Traveler'}
                                            </h2>
                                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border backdrop-blur-md ${roleBadgeColor(profile?.role)} bg-white/90 text-slate-900 border-white/40`}>
                                                {roleDisplayName(profile?.role)}
                                            </span>
                                        </div>
                                        <p className="text-white/80 text-sm mt-1 flex items-center gap-2">
                                            <Mail className="w-3.5 h-3.5 text-white/70" />
                                            {profile?.email}
                                        </p>
                                        <p className="text-white/60 text-xs mt-2 flex items-center gap-1.5 font-mono">
                                            <Award className="w-3.5 h-3.5 text-amber-300" />
                                            Member ID: FLYIT-USR-{String(profile?.id || 1).padStart(6, '0')}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-2 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-white/10">
                                    <div className="bg-white/10 backdrop-blur-sm border border-white/15 px-4 py-2 rounded-xl text-left md:text-right w-full sm:w-auto">
                                        <span className="text-[10px] uppercase font-bold tracking-wider text-white/60 block">
                                            Account Status
                                        </span>
                                        <span className="text-sm font-bold text-emerald-300 flex items-center gap-1.5 md:justify-end">
                                            <ShieldCheck className="w-4 h-4" /> Verified & Active
                                        </span>
                                    </div>
                                    {profile?.lastLogin && (
                                        <span className="text-[11px] text-white/60 flex items-center gap-1">
                                            <Clock className="w-3 h-3" /> Last Active: {new Date(profile.lastLogin).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Stats Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <Card className="p-5 rounded-2xl bg-surface border border-outline-variant/40 shadow-xs flex flex-row items-center justify-between">
                                <div>
                                    <span className="text-xs font-semibold text-outline uppercase tracking-wider block">
                                        Total Bookings
                                    </span>
                                    <span className="text-3xl font-extrabold text-foreground mt-1 block">
                                        {bookings.length}
                                    </span>
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                                    <Ticket className="w-6 h-6" />
                                </div>
                            </Card>

                            <Card className="p-5 rounded-2xl bg-surface border border-outline-variant/40 shadow-xs flex flex-row items-center justify-between">
                                <div>
                                    <span className="text-xs font-semibold text-outline uppercase tracking-wider block">
                                        Upcoming Flights
                                    </span>
                                    <span className="text-3xl font-extrabold text-primary mt-1 block">
                                        {upcomingBookingsCount}
                                    </span>
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                                    <Plane className="w-6 h-6" />
                                </div>
                            </Card>

                            <Card className="p-5 rounded-2xl bg-surface border border-outline-variant/40 shadow-xs flex flex-row items-center justify-between">
                                <div>
                                    <span className="text-xs font-semibold text-outline uppercase tracking-wider block">
                                        Tier Level
                                    </span>
                                    <span className="text-2xl font-extrabold text-foreground mt-1 block">
                                        {bookings.length >= 10 ? 'Platinum' : bookings.length >= 3 ? 'Gold' : 'Silver'}
                                    </span>
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                                    <Award className="w-6 h-6" />
                                </div>
                            </Card>
                        </div>

                        {/* Personal Information & Quick Links Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Left: Detailed Info */}
                            <div className="lg:col-span-2">
                                <Card className="p-6 sm:p-8 rounded-2xl bg-surface border border-outline-variant/40 shadow-xs">
                                    <div className="flex items-center justify-between pb-4 border-b border-outline-variant/30 mb-6">
                                        <Typography type="h3" className="text-lg font-bold">
                                            Personal Details
                                        </Typography>
                                        <span className="text-xs text-outline flex items-center gap-1">
                                            <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Synchronized with User Registry
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div>
                                            <span className="text-xs font-bold text-outline uppercase tracking-wider block mb-1">
                                                Full Name
                                            </span>
                                            <p className="text-base font-semibold text-foreground flex items-center gap-2">
                                                <UserIcon className="w-4 h-4 text-primary" />
                                                {profile?.fullName || 'Not provided'}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-xs font-bold text-outline uppercase tracking-wider block mb-1">
                                                Email Address
                                            </span>
                                            <p className="text-base font-semibold text-foreground flex items-center gap-2">
                                                <Mail className="w-4 h-4 text-primary" />
                                                {profile?.email || 'Not provided'}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-xs font-bold text-outline uppercase tracking-wider block mb-1">
                                                Phone Number
                                            </span>
                                            <p className="text-base font-semibold text-foreground flex items-center gap-2">
                                                <Phone className="w-4 h-4 text-primary" />
                                                {profile?.phone || 'Not provided'}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-xs font-bold text-outline uppercase tracking-wider block mb-1">
                                                System Role
                                            </span>
                                            <p className="text-base font-semibold text-foreground flex items-center gap-2">
                                                <ShieldCheck className="w-4 h-4 text-primary" />
                                                {profile?.role || 'ROLE_USER'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-8 pt-6 border-t border-outline-variant/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                        <div>
                                            <p className="text-xs font-bold text-foreground">Session Security</p>
                                            <p className="text-xs text-outline mt-0.5">JWT authentication protected by RSA cryptographic signatures.</p>
                                        </div>
                                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-success/10 text-success border border-success/30">
                                            Active Session
                                        </span>
                                    </div>
                                </Card>
                            </div>

                            {/* Right: Quick Actions */}
                            <div className="flex flex-col gap-4">
                                <Card className="p-6 rounded-2xl bg-surface border border-outline-variant/40 shadow-xs">
                                    <Typography type="h3" className="text-base font-bold mb-4">
                                        Quick Shortcuts
                                    </Typography>

                                    <div className="flex flex-col gap-3">
                                        <button
                                            onClick={() => navigate(ROUTES.MY_BOOKINGS)}
                                            className="w-full p-3.5 rounded-xl bg-surface-variant hover:bg-outline-variant/30 text-foreground transition-all flex items-center justify-between font-bold text-sm cursor-pointer"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Ticket className="w-4 h-4 text-primary" />
                                                <span>My Bookings</span>
                                            </div>
                                            <span className="text-xs text-outline font-normal">{bookings.length} trips →</span>
                                        </button>

                                        <button
                                            onClick={() => navigate(ROUTES.MANAGE_BOOKING)}
                                            className="w-full p-3.5 rounded-xl bg-surface-variant hover:bg-outline-variant/30 text-foreground transition-all flex items-center justify-between font-bold text-sm cursor-pointer"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Search className="w-4 h-4 text-primary" />
                                                <span>Find Trip by PNR</span>
                                            </div>
                                            <span className="text-xs text-outline font-normal">Lookup →</span>
                                        </button>

                                        <button
                                            onClick={() => navigate(ROUTES.HOME)}
                                            className="w-full p-3.5 rounded-xl bg-surface-variant hover:bg-outline-variant/30 text-foreground transition-all flex items-center justify-between font-bold text-sm cursor-pointer"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Plane className="w-4 h-4 text-primary" />
                                                <span>Book a New Flight</span>
                                            </div>
                                            <span className="text-xs text-outline font-normal">Search →</span>
                                        </button>

                                        {profile?.role === 'ROLE_AIRLINE_OWNER' && (
                                            <button
                                                onClick={() => navigate(ROUTES.OWNER_DASHBOARD)}
                                                className="w-full p-3.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 transition-all flex items-center justify-between font-bold text-sm cursor-pointer"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Calendar className="w-4 h-4" />
                                                    <span>Airline Operations</span>
                                                </div>
                                                <span className="text-xs">Dashboard →</span>
                                            </button>
                                        )}
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Profile;
