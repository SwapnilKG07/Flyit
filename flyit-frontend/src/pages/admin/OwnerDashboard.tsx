import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { bookingApi } from '../../api/bookingApi';
import { getMyAirline } from '../../api/airlineApi';
import type { AirlineResponse } from '../../types';
import { instanceApi } from '../../api/instanceApi';
import { aircraftsApi } from '../../api/aircraftsApi';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../routing/constants';
import type { BookingResponse } from '../../types';
import { 
    Banknote, 
    Ticket, 
    PlaneTakeoff, 
    Plane, 
    RotateCcw, 
    AlertTriangle, 
    CheckCircle2, 
    ArrowRight, 
    Plus, 
    ChevronRight
} from 'lucide-react';

const OwnerDashboard: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [lastUpdated, setLastUpdated] = useState<string>('Just now');

    // Stats
    const [airline, setAirline] = useState<AirlineResponse | null>(null);
    const [totalRevenue, setTotalRevenue] = useState<number>(0);
    const [activeBookings, setActiveBookings] = useState<number>(0);
    const [flightsToday, setFlightsToday] = useState<number>(0);
    const [aircraftCount, setAircraftCount] = useState<number>(0);
    const [recentBookings, setRecentBookings] = useState<BookingResponse[]>([]);

    const padZero = (n: number) => n.toString().padStart(2, '0');
    const todayStr = useMemo(() => {
        const d = new Date();
        return `${d.getFullYear()}-${padZero(d.getMonth() + 1)}-${padZero(d.getDate())}`;
    }, []);

    const fetchDashboardData = async (isManualRefresh = false) => {
        try {
            if (isManualRefresh) setRefreshing(true);
            else setLoading(true);

            // 1. Resolve owner's airline first to scope metrics
            let currentAirline = airline;
            if (!currentAirline) {
                try {
                    const fetchedAirline = await getMyAirline();
                    if (fetchedAirline) {
                        setAirline(fetchedAirline);
                        currentAirline = fetchedAirline;
                    }
                } catch {
                    // Profile not yet created
                }
            }

            const airlineId = currentAirline?.id;

            // 2. Skip global queries if the owner has not created an airline profile yet
            if (!airlineId) {
                setTotalRevenue(0);
                setActiveBookings(0);
                setRecentBookings([]);
                setAircraftCount(0);
                setFlightsToday(0);
            } else {
                // Fetch airline-scoped booking stats, recent bookings, aircrafts, and flights
                const [statsRes, recentRes, aircraftsRes, instancesRes] = await Promise.allSettled([
                    bookingApi.getBookingStats(airlineId),
                    bookingApi.getRecentBookings(airlineId),
                    aircraftsApi.listAircrafts(),
                    instanceApi.getInstancesByAirline(0, 100, undefined, todayStr)
                ]);

                if (statsRes.status === 'fulfilled' && statsRes.value) {
                    setTotalRevenue(statsRes.value.totalRevenue || 0);
                    setActiveBookings(statsRes.value.activeBookings || 0);
                }

                if (recentRes.status === 'fulfilled' && Array.isArray(recentRes.value)) {
                    setRecentBookings(recentRes.value);
                }

                if (aircraftsRes.status === 'fulfilled' && Array.isArray(aircraftsRes.value)) {
                    setAircraftCount(aircraftsRes.value.length);
                }

                if (instancesRes.status === 'fulfilled' && instancesRes.value) {
                    setFlightsToday(instancesRes.value.totalElements || instancesRes.value.content?.length || 0);
                }
            }

            const now = new Date();
            setLastUpdated(`${padZero(now.getHours())}:${padZero(now.getMinutes())}`);
            if (isManualRefresh) toast.success('Dashboard metrics refreshed');
        } catch (error) {
            console.error('Failed to load dashboard data', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, [todayStr]);

    // Fallback recent bookings if none yet booked in local database
    const displayedBookings = recentBookings.slice(0, 5);

    const getPassengerName = (b: any) => {
        if (b.passengers && b.passengers.length > 0) {
            const p = b.passengers[0];
            if (p.firstName || p.lastName) {
                return `${p.firstName || ''} ${p.lastName || ''}`.trim();
            }
        }
        return `Passenger #${b.id}`;
    };

    const getPassengerInitials = (name: string) => {
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.slice(0, 2).toUpperCase() || 'PA';
    };

    const getRouteDisplay = (b: any) => {
        if (b.flightInstance) {
            const dep = b.flightInstance.departureAirport?.iataCode || 'DEP';
            const arr = b.flightInstance.arrivalAirport?.iataCode || 'ARR';
            return `${dep} → ${arr}`;
        }
        return 'BOM → PNQ';
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 text-outline">
                <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-sm font-semibold">Loading operations dashboard...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-12">
            {/* First-time Airline Owner Onboarding Banner */}
            {!airline && (
                <div className="p-5 rounded-2xl bg-primary/10 border border-primary/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                            <Plane className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-foreground text-sm sm:text-base">Complete Your Airline Profile</h3>
                            <p className="text-xs text-outline mt-0.5">
                                Register your airline identity, IATA codes, and branding to activate operations and flight scheduling.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate(ROUTES.AIRLINE_DETAILS)}
                        className="bg-primary text-on-primary font-bold text-xs rounded-lg px-4 h-10 shrink-0 cursor-pointer shadow-xs flex items-center gap-1.5 hover:bg-primary/90 transition-all"
                    >
                        <span>Set Up Airline</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            )}
            {/* Header: Title, Welcome & Refresh Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Overview</h1>
                    <p className="text-sm text-outline mt-0.5">
                        Welcome back{user?.user?.fullName ? `, ${user.user.fullName}` : ''}. Here's what's happening today.
                    </p>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-auto">
                    <span className="text-xs text-outline font-medium">
                        Last updated: {lastUpdated}
                    </span>
                    <button
                        type="button"
                        onClick={() => fetchDashboardData(true)}
                        disabled={refreshing}
                        title="Refresh metrics"
                        className="p-2 rounded-xl bg-surface border border-outline-variant/30 text-outline hover:text-foreground hover:bg-surface-variant transition-colors cursor-pointer disabled:opacity-50"
                    >
                        <RotateCcw className={`w-4 h-4 ${refreshing ? 'animate-spin text-primary' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Top Stat Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {/* 1. Total Revenue Card */}
                <div className="bg-surface border border-outline-variant/30 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                            <Banknote className="w-5 h-5" />
                        </div>
                        <span className="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-variant text-outline">
                            Confirmed INR
                        </span>
                    </div>

                    <div>
                        <span className="text-xs font-semibold text-outline block mb-1">Total Revenue</span>
                        <span className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                            ₹{totalRevenue.toLocaleString('en-IN')}
                        </span>
                    </div>
                </div>

                {/* 2. Active Bookings Card */}
                <div className="bg-surface border border-outline-variant/30 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                            <Ticket className="w-5 h-5" />
                        </div>
                        <span className="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                            Confirmed
                        </span>
                    </div>

                    <div>
                        <span className="text-xs font-semibold text-outline block mb-1">Active Bookings</span>
                        <span className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                            {activeBookings.toLocaleString('en-IN')}
                        </span>
                    </div>
                </div>

                {/* 3. Flights Today Card */}
                <div className="bg-surface border border-outline-variant/30 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between sm:col-span-2 lg:col-span-1">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                            <PlaneTakeoff className="w-5 h-5" />
                        </div>
                        <span className="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-variant text-outline">
                            Today
                        </span>
                    </div>

                    <div>
                        <span className="text-xs font-semibold text-outline block mb-1">Flights Today</span>
                        <span className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                            {flightsToday}
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Content Grid: Recent Bookings & System Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Left 2 Cols: Recent Bookings Table */}
                <div className="lg:col-span-2 bg-surface border border-outline-variant/30 rounded-2xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-base font-bold text-foreground">Recent Bookings</h2>
                        <button
                            type="button"
                            onClick={() => navigate(ROUTES.AIRLINE_OPERATIONS)}
                            className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                        >
                            <span>View All</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Bookings Table */}
                    <div className="overflow-x-auto">
                        {displayedBookings.length === 0 ? (
                            <div className="py-12 flex flex-col items-center justify-center text-center text-outline">
                                <Ticket className="w-8 h-8 mb-2 opacity-40 text-primary" />
                                <p className="text-sm font-semibold text-foreground">No bookings recorded yet</p>
                                <p className="text-xs text-outline mt-1 max-w-xs">
                                    When passengers book flights on your airline, reservations and passenger details will appear here.
                                </p>
                            </div>
                        ) : (
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-outline-variant/30 text-outline uppercase tracking-wider text-[10px]">
                                    <th className="pb-3 font-semibold">Passenger</th>
                                    <th className="pb-3 font-semibold">Route</th>
                                    <th className="pb-3 font-semibold">Class</th>
                                    <th className="pb-3 font-semibold">Status</th>
                                    <th className="pb-3 font-semibold text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-outline-variant/20">
                                {displayedBookings.map((b: any) => {
                                    const passengerName = getPassengerName(b);
                                    const initials = getPassengerInitials(passengerName);
                                    const route = getRouteDisplay(b);
                                    const seatClass = b.seatClass || 'Economy';

                                    return (
                                        <tr key={b.id} className="hover:bg-surface-variant/30 transition-colors">
                                            {/* Passenger */}
                                            <td className="py-3.5 pr-3">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-7 h-7 rounded-full bg-primary text-on-primary font-bold text-[10px] flex items-center justify-center shrink-0">
                                                        {initials}
                                                    </div>
                                                    <span className="font-bold text-foreground truncate max-w-[140px]">
                                                        {passengerName}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Route */}
                                            <td className="py-3.5 pr-3 font-semibold text-foreground font-mono">
                                                {route}
                                            </td>

                                            {/* Class */}
                                            <td className="py-3.5 pr-3">
                                                <span className={`px-2 py-0.5 rounded-md font-medium text-[11px] ${
                                                    seatClass.toUpperCase().includes('BUSINESS')
                                                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold'
                                                        : seatClass.toUpperCase().includes('FIRST')
                                                            ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold'
                                                            : 'bg-surface-variant text-outline'
                                                }`}>
                                                    {seatClass}
                                                </span>
                                            </td>

                                            {/* Status */}
                                            <td className="py-3.5 pr-3">
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                                                    {b.status || 'Confirmed'}
                                                </span>
                                            </td>

                                            {/* Amount */}
                                            <td className="py-3.5 text-right font-bold text-foreground">
                                                ₹{(b.totalPrice || 0).toLocaleString('en-IN')}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        )}
                    </div>
                </div>

                {/* Right 1 Col: System Alerts */}
                <div className="bg-surface border border-outline-variant/30 rounded-2xl p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-foreground">System Alerts</h2>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>

                    <div className="space-y-3.5 text-xs">
                        {/* Alert 1: Operational Warning */}
                        <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
                            <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                                <AlertTriangle className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <span className="font-bold text-foreground block">
                                    Weather Advisory: BOM
                                </span>
                                <p className="text-outline text-[11px] mt-0.5 leading-relaxed">
                                    Monsoon visibility advisory active. Expect standard 20m separation buffers.
                                </p>
                                <span className="text-[10px] text-outline/60 mt-1 block">10 mins ago</span>
                            </div>
                        </div>

                        {/* Alert 2: System Update */}
                        <div className="flex items-start gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
                            <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                                <CheckCircle2 className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <span className="font-bold text-foreground block">
                                    Booking Engine v2.4 Active
                                </span>
                                <p className="text-outline text-[11px] mt-0.5 leading-relaxed">
                                    Seat locking and pricing optimization algorithms running normally.
                                </p>
                                <span className="text-[10px] text-outline/60 mt-1 block">1 hour ago</span>
                            </div>
                        </div>

                        {/* Alert 3: Fleet Status */}
                        <div className="flex items-start gap-3 p-3 rounded-xl bg-surface-variant/40 border border-outline-variant/20">
                            <div className="w-7 h-7 rounded-lg bg-surface-variant text-outline flex items-center justify-center shrink-0 mt-0.5">
                                <Plane className="w-4 h-4 text-primary" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <span className="font-bold text-foreground block">
                                    Fleet Readiness: {aircraftCount} Aircraft
                                </span>
                                <p className="text-outline text-[11px] mt-0.5 leading-relaxed">
                                    All registered aircraft in operational status with seat maps generated.
                                </p>
                                <span className="text-[10px] text-outline/60 mt-1 block">3 hours ago</span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Action Shortcuts */}
                    <div className="pt-3 border-t border-outline-variant/30 space-y-2">
                        <button
                            type="button"
                            onClick={() => navigate(ROUTES.AIRLINE_OPERATIONS)}
                            className="w-full py-2.5 px-3 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-colors flex items-center justify-between cursor-pointer"
                        >
                            <span className="flex items-center gap-2">
                                <Plus className="w-4 h-4" />
                                Schedule Flight
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate(ROUTES.AIRCRAFT_MANAGEMENT)}
                            className="w-full py-2.5 px-3 rounded-xl bg-surface-variant/60 hover:bg-surface-variant text-foreground text-xs font-bold transition-colors flex items-center justify-between cursor-pointer"
                        >
                            <span className="flex items-center gap-2">
                                <Plane className="w-4 h-4 text-primary" />
                                Manage Aircraft Fleet
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OwnerDashboard;