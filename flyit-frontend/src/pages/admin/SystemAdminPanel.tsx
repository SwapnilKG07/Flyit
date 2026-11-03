import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { 
    CheckCircle, 
    PauseCircle, 
    Ban, 
    Globe, 
    RefreshCw, 
    ChevronLeft, 
    ChevronRight, 
    Building2,
    Search,
    RotateCcw
} from 'lucide-react';
import { Button, TextField, Input, Label } from '@heroui/react';
import toast from 'react-hot-toast';
import { changeAirlineStatus, getAllAirlines, type PagedAirlineResponse } from '../../api/airlineApi';
import type { AirlineResponse, AirlineStatus } from '../../types';

// ─── Status Badge ────────────────────────────────────────────────────────────
const StatusBadge: React.FC<{ status: AirlineStatus }> = ({ status }) => {
    const cfg = {
        ACTIVE:   { label: 'Active',    className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
        INACTIVE: { label: 'Suspended', className: 'bg-amber-500/15  text-amber-600 dark:text-amber-400  border-amber-500/30'  },
        BANNED:   { label: 'Banned',    className: 'bg-rose-500/15   text-rose-600 dark:text-rose-400    border-rose-500/30'   },
    };
    const { label, className } = cfg[status] ?? cfg.ACTIVE;
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${className}`}>
            {label}
        </span>
    );
};

// ─── Action Buttons ───────────────────────────────────────────────────────────
interface ActionProps {
    airline: AirlineResponse;
    onDone: (updated: AirlineResponse) => void;
}

const AirlineActions: React.FC<ActionProps> = ({ airline, onDone }) => {
    const [loading, setLoading] = useState<string | null>(null);
    const id = airline.Id ?? airline.id!;

    const handle = async (action: 'approve' | 'suspend' | 'ban', label: string) => {
        setLoading(action);
        try {
            const updated = await changeAirlineStatus(id, action);
            onDone(updated);
            toast.success(`${airline.name} ${label}`);
        } catch {
            toast.error(`Failed to ${action} ${airline.name}`);
        } finally {
            setLoading(null);
        }
    };

    const status = airline.status;

    return (
        <div className="flex items-center gap-1.5 flex-wrap">
            {status !== 'ACTIVE' && (
                <Button
                    size="sm"
                    className="h-8 px-2.5 text-xs font-semibold rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 cursor-pointer flex items-center gap-1.5 transition-all"
                    isDisabled={loading !== null}
                    onPress={() => handle('approve', 'approved')}
                >
                    {loading === 'approve'
                        ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        : <CheckCircle className="w-3.5 h-3.5" />}
                    <span>Approve</span>
                </Button>
            )}
            {status !== 'INACTIVE' && (
                <Button
                    size="sm"
                    className="h-8 px-2.5 text-xs font-semibold rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25 cursor-pointer flex items-center gap-1.5 transition-all"
                    isDisabled={loading !== null}
                    onPress={() => handle('suspend', 'suspended')}
                >
                    {loading === 'suspend'
                        ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        : <PauseCircle className="w-3.5 h-3.5" />}
                    <span>Suspend</span>
                </Button>
            )}
            {status !== 'BANNED' && (
                <Button
                    size="sm"
                    className="h-8 px-2.5 text-xs font-semibold rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-500/25 cursor-pointer flex items-center gap-1.5 transition-all"
                    isDisabled={loading !== null}
                    onPress={() => handle('ban', 'banned')}
                >
                    {loading === 'ban'
                        ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        : <Ban className="w-3.5 h-3.5" />}
                    <span>Ban</span>
                </Button>
            )}
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const SystemAdminPanel: React.FC = () => {
    const [data, setData] = useState<PagedAirlineResponse | null>(null);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<string>('Just now');
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | AirlineStatus>('ALL');

    const padZero = (n: number) => n.toString().padStart(2, '0');

    const fetch = useCallback(async (isManual = false) => {
        setLoading(true);
        try {
            const res = await getAllAirlines(page, 15);
            setData(res);
            const now = new Date();
            setLastUpdated(`${padZero(now.getHours())}:${padZero(now.getMinutes())}`);
            if (isManual) toast.success('Airlines data refreshed');
        } catch {
            toast.error('Failed to load airlines');
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => { 
        fetch(); 
    }, [fetch]);

    const handleStatusUpdate = (updated: AirlineResponse) => {
        setData(prev => {
            if (!prev) return prev;
            const updId = updated.Id ?? updated.id;
            return {
                ...prev,
                content: prev.content.map(a =>
                    (a.Id ?? a.id) === updId ? updated : a
                ),
            };
        });
    };

    // Filtered airlines based on client search & status filter
    const displayedAirlines = useMemo(() => {
        if (!data?.content) return [];
        return data.content.filter(airline => {
            const matchesSearch = searchQuery.trim() === '' || 
                airline.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                airline.iataCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                airline.icaoCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                airline.alias?.toLowerCase().includes(searchQuery.toLowerCase());
            
            const matchesStatus = statusFilter === 'ALL' || airline.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [data, searchQuery, statusFilter]);

    // Aggregate statistics
    const stats = useMemo(() => {
        const total = data?.totalElements || data?.content?.length || 0;
        const active = data?.content.filter(a => a.status === 'ACTIVE').length || 0;
        const suspended = data?.content.filter(a => a.status === 'INACTIVE').length || 0;
        const banned = data?.content.filter(a => a.status === 'BANNED').length || 0;
        return { total, active, suspended, banned };
    }, [data]);

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-12">
            {/* Header: Title, Description & Action Control */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Airlines Governance</h1>
                    <p className="text-sm text-outline mt-0.5">
                        Audit, verify, and regulate registered airline carriers across Flyit
                    </p>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-auto">
                    <span className="text-xs text-outline font-medium">
                        Last updated: {lastUpdated}
                    </span>
                    <button
                        type="button"
                        onClick={() => fetch(true)}
                        disabled={loading}
                        title="Refresh airlines"
                        className="p-2 rounded-xl bg-surface border border-outline-variant/30 text-outline hover:text-foreground hover:bg-surface-variant transition-colors cursor-pointer disabled:opacity-50"
                    >
                        <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin text-primary' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Top Stat Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Total Airlines */}
                <div className="bg-surface border border-outline-variant/30 rounded-2xl p-4 shadow-xs relative overflow-hidden flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                            <Building2 className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400">
                            Registered
                        </span>
                    </div>
                    <div>
                        <span className="text-xs font-semibold text-outline block mb-1">Total Carriers</span>
                        <span className="text-2xl font-extrabold text-foreground tracking-tight">
                            {stats.total}
                        </span>
                    </div>
                </div>

                {/* 2. Active Airlines */}
                <div className="bg-surface border border-outline-variant/30 rounded-2xl p-4 shadow-xs relative overflow-hidden flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                            <CheckCircle className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            Operational
                        </span>
                    </div>
                    <div>
                        <span className="text-xs font-semibold text-outline block mb-1">Active Status</span>
                        <span className="text-2xl font-extrabold text-foreground tracking-tight">
                            {stats.active}
                        </span>
                    </div>
                </div>

                {/* 3. Suspended Airlines */}
                <div className="bg-surface border border-outline-variant/30 rounded-2xl p-4 shadow-xs relative overflow-hidden flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                            <PauseCircle className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            Review Required
                        </span>
                    </div>
                    <div>
                        <span className="text-xs font-semibold text-outline block mb-1">Suspended</span>
                        <span className="text-2xl font-extrabold text-foreground tracking-tight">
                            {stats.suspended}
                        </span>
                    </div>
                </div>

                {/* 4. Banned Airlines */}
                <div className="bg-surface border border-outline-variant/30 rounded-2xl p-4 shadow-xs relative overflow-hidden flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                            <Ban className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">
                            Restricted
                        </span>
                    </div>
                    <div>
                        <span className="text-xs font-semibold text-outline block mb-1">Banned</span>
                        <span className="text-2xl font-extrabold text-foreground tracking-tight">
                            {stats.banned}
                        </span>
                    </div>
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-surface border border-outline-variant/30 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Search input */}
                <div className="max-w-md w-full">
                    <TextField className="w-full flex flex-col gap-1">
                        <Label className="sr-only">Search Airlines</Label>
                        <div className="relative flex items-center">
                            <Search className="w-4 h-4 text-tertiary absolute left-3 pointer-events-none" />
                            <Input
                                aria-label="Search airlines"
                                value={searchQuery}
                                placeholder="Search by airline name, IATA or ICAO..."
                                variant="secondary"
                                className="rounded-xl pl-9 text-sm"
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </TextField>
                </div>

                {/* Status Segmented Buttons */}
                <div className="flex items-center gap-1 bg-surface-variant/50 p-1 rounded-xl self-start sm:self-auto border border-outline-variant/20 overflow-x-auto max-w-full">
                    {(['ALL', 'ACTIVE', 'INACTIVE', 'BANNED'] as const).map(st => (
                        <button
                            key={st}
                            type="button"
                            onClick={() => setStatusFilter(st)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                                statusFilter === st
                                    ? 'bg-surface text-foreground shadow-xs font-extrabold'
                                    : 'text-tertiary hover:text-foreground'
                            }`}
                        >
                            {st === 'ALL' ? 'All Airlines' : st === 'INACTIVE' ? 'Suspended' : st}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Table / Cards */}
            <div>
                {loading && !data ? (
                    <div className="flex flex-col items-center justify-center h-56 bg-surface border border-outline-variant/30 rounded-2xl text-tertiary gap-3">
                        <RefreshCw className="w-6 h-6 animate-spin text-primary" />
                        <p className="text-sm font-medium">Loading carrier network...</p>
                    </div>
                ) : displayedAirlines.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-56 bg-surface border border-outline-variant/30 rounded-2xl text-tertiary gap-2 p-6 text-center">
                        <Building2 className="w-8 h-8 opacity-40" />
                        <p className="text-base font-semibold text-foreground">No airlines found</p>
                        <p className="text-xs text-outline">
                            {searchQuery ? 'Try clearing your search query or status filter.' : 'No airline carriers are registered in the system yet.'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table View */}
                        <div className="hidden md:block rounded-2xl border border-outline-variant/30 overflow-hidden bg-surface shadow-xs">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-surface-variant/60 text-tertiary text-xs uppercase tracking-wider border-b border-outline-variant/30">
                                        <th className="text-left px-5 py-3.5 font-bold">Airline Carrier</th>
                                        <th className="text-left px-5 py-3.5 font-bold">IATA / ICAO</th>
                                        <th className="text-left px-5 py-3.5 font-bold">Official Site</th>
                                        <th className="text-left px-5 py-3.5 font-bold">Status</th>
                                        <th className="text-left px-5 py-3.5 font-bold">Governance Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-outline-variant/20">
                                    {displayedAirlines.map(airline => (
                                        <tr key={airline.Id ?? airline.id} className="hover:bg-surface-variant/30 transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    {airline.logoUrl ? (
                                                        <img
                                                            src={airline.logoUrl}
                                                            alt={airline.name}
                                                            className="w-9 h-9 rounded-xl object-contain bg-white p-1 border border-outline-variant/30 shadow-xs"
                                                        />
                                                    ) : (
                                                        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                                            <span className="text-xs font-bold text-primary">
                                                                {airline.iataCode?.slice(0, 2) || 'AL'}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-bold text-foreground text-sm">{airline.name}</p>
                                                        {airline.alias && <p className="text-xs text-outline">{airline.alias}</p>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-1.5 font-mono text-xs">
                                                    <span className="bg-surface-variant px-2 py-0.5 rounded-md font-semibold text-foreground">
                                                        {airline.iataCode}
                                                    </span>
                                                    {airline.icaoCode && (
                                                        <span className="bg-surface-variant/60 px-2 py-0.5 rounded-md text-outline">
                                                            {airline.icaoCode}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                {airline.website ? (
                                                    <a
                                                        href={airline.website}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-primary hover:underline flex items-center gap-1.5 text-xs font-medium max-w-[200px] truncate"
                                                    >
                                                        <Globe className="w-3.5 h-3.5 shrink-0" />
                                                        <span className="truncate">{airline.website.replace(/^https?:\/\//, '')}</span>
                                                    </a>
                                                ) : (
                                                    <span className="text-outline text-xs">—</span>
                                                )}
                                            </td>
                                            <td className="px-5 py-4">
                                                <StatusBadge status={airline.status} />
                                            </td>
                                            <td className="px-5 py-4">
                                                <AirlineActions airline={airline} onDone={handleStatusUpdate} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards View */}
                        <div className="md:hidden space-y-3">
                            {displayedAirlines.map(airline => (
                                <div
                                    key={airline.Id ?? airline.id}
                                    className="rounded-2xl border border-outline-variant/30 bg-surface p-4 space-y-3 shadow-xs"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            {airline.logoUrl ? (
                                                <img 
                                                    src={airline.logoUrl} 
                                                    alt={airline.name} 
                                                    className="w-10 h-10 rounded-xl object-contain bg-white p-1 border border-outline-variant/30" 
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                                    <span className="text-xs font-bold text-primary">
                                                        {airline.iataCode?.slice(0, 2) || 'AL'}
                                                    </span>
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-bold text-foreground text-sm">{airline.name}</p>
                                                <p className="text-xs text-outline font-mono">
                                                    {airline.iataCode} {airline.icaoCode ? `· ${airline.icaoCode}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                        <StatusBadge status={airline.status} />
                                    </div>

                                    {airline.website && (
                                        <div className="text-xs text-outline flex items-center gap-1">
                                            <Globe className="w-3.5 h-3.5 text-primary shrink-0" />
                                            <a 
                                                href={airline.website} 
                                                target="_blank" 
                                                rel="noreferrer" 
                                                className="text-primary hover:underline truncate"
                                            >
                                                {airline.website.replace(/^https?:\/\//, '')}
                                            </a>
                                        </div>
                                    )}

                                    <div className="pt-2 border-t border-outline-variant/20">
                                        <AirlineActions airline={airline} onDone={handleStatusUpdate} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination Bar */}
                        {data && data.totalPages > 1 && (
                            <div className="flex items-center justify-between bg-surface border border-outline-variant/30 rounded-2xl px-4 py-3 shadow-xs">
                                <p className="text-xs font-medium text-outline">
                                    Page <span className="font-bold text-foreground">{data.number + 1}</span> of <span className="font-bold text-foreground">{data.totalPages}</span>
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        className="h-8 px-3 rounded-xl bg-surface-variant text-tertiary hover:bg-outline-variant/40 cursor-pointer flex items-center gap-1 text-xs font-semibold"
                                        isDisabled={page === 0}
                                        onPress={() => setPage(p => p - 1)}
                                    >
                                        <ChevronLeft className="w-3.5 h-3.5" />
                                        <span>Prev</span>
                                    </Button>
                                    <Button
                                        size="sm"
                                        className="h-8 px-3 rounded-xl bg-surface-variant text-tertiary hover:bg-outline-variant/40 cursor-pointer flex items-center gap-1 text-xs font-semibold"
                                        isDisabled={page >= data.totalPages - 1}
                                        onPress={() => setPage(p => p + 1)}
                                    >
                                        <span>Next</span>
                                        <ChevronRight className="w-3.5 h-3.5" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default SystemAdminPanel;
