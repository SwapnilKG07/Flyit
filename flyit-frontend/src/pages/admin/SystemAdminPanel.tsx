import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, CheckCircle, PauseCircle, Ban, Globe, RefreshCw, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { Button } from '@heroui/react';
import toast from 'react-hot-toast';
import { changeAirlineStatus, getAllAirlines, type PagedAirlineResponse } from '../../api/airlineApi';
import type { AirlineResponse, AirlineStatus } from '../../types';

// ─── Status Badge ────────────────────────────────────────────────────────────
const StatusBadge: React.FC<{ status: AirlineStatus }> = ({ status }) => {
    const cfg = {
        ACTIVE:   { label: 'Active',    className: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30' },
        INACTIVE: { label: 'Suspended', className: 'bg-amber-500/15  text-amber-500  border-amber-500/30'  },
        BANNED:   { label: 'Banned',    className: 'bg-red-500/15    text-red-500    border-red-500/30'    },
    };
    const { label, className } = cfg[status] ?? cfg.ACTIVE;
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${className}`}>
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
        <div className="flex items-center gap-2 flex-wrap">
            {status !== 'ACTIVE' && (
                <Button
                    size="sm"
                    className="h-7 px-2.5 text-xs font-semibold rounded-md bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 cursor-pointer flex items-center gap-1"
                    isDisabled={loading !== null}
                    onPress={() => handle('approve', 'approved')}
                >
                    {loading === 'approve'
                        ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        : <CheckCircle className="w-3.5 h-3.5" />}
                    Approve
                </Button>
            )}
            {status !== 'INACTIVE' && (
                <Button
                    size="sm"
                    className="h-7 px-2.5 text-xs font-semibold rounded-md bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 cursor-pointer flex items-center gap-1"
                    isDisabled={loading !== null}
                    onPress={() => handle('suspend', 'suspended')}
                >
                    {loading === 'suspend'
                        ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        : <PauseCircle className="w-3.5 h-3.5" />}
                    Suspend
                </Button>
            )}
            {status !== 'BANNED' && (
                <Button
                    size="sm"
                    className="h-7 px-2.5 text-xs font-semibold rounded-md bg-red-500/15 text-red-600 hover:bg-red-500/25 cursor-pointer flex items-center gap-1"
                    isDisabled={loading !== null}
                    onPress={() => handle('ban', 'banned')}
                >
                    {loading === 'ban'
                        ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        : <Ban className="w-3.5 h-3.5" />}
                    Ban
                </Button>
            )}
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const SystemAdminPanel: React.FC = () => {
    const navigate = useNavigate();
    const [data, setData] = useState<PagedAirlineResponse | null>(null);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(false);

    const fetch = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getAllAirlines(page, 10);
            setData(res);
        } catch {
            toast.error('Failed to load airlines');
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => { fetch(); }, [fetch]);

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

    return (
        <div className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="max-w-7xl mx-auto mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Shield className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-on-surface">System Admin</h1>
                        <p className="text-sm text-tertiary">Airline Governance &amp; Status Control</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                    <Button
                        size="sm"
                        className="h-9 px-4 text-sm font-semibold rounded-lg bg-surface-variant text-tertiary hover:bg-outline-variant/40 cursor-pointer flex items-center gap-2"
                        onPress={() => navigate('/system/locations')}
                    >
                        <MapPin className="w-4 h-4 text-primary" />
                        Manage Locations
                    </Button>
                    <Button
                        size="sm"
                        className="h-9 px-4 text-sm font-semibold rounded-lg bg-surface-variant text-tertiary hover:bg-outline-variant/40 cursor-pointer flex items-center gap-2"
                        isDisabled={loading}
                        onPress={fetch}
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Stats Row */}
            {data && (
                <div className="max-w-7xl mx-auto mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                        { label: 'Total Airlines', value: data.totalElements, color: 'text-on-surface' },
                        { label: 'Active', value: data.content.filter(a => a.status === 'ACTIVE').length, color: 'text-emerald-500' },
                        { label: 'Suspended', value: data.content.filter(a => a.status === 'INACTIVE').length, color: 'text-amber-500' },
                        { label: 'Banned', value: data.content.filter(a => a.status === 'BANNED').length, color: 'text-red-500' },
                    ].map(stat => (
                        <div key={stat.label} className="rounded-xl bg-surface border border-outline-variant/30 p-4">
                            <p className="text-xs text-tertiary font-medium mb-1">{stat.label}</p>
                            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Table / Cards */}
            <div className="max-w-7xl mx-auto">
                {loading && !data ? (
                    <div className="flex items-center justify-center h-48 text-tertiary">Loading airlines…</div>
                ) : data?.content.length === 0 ? (
                    <div className="flex items-center justify-center h-48 text-tertiary">No airlines found.</div>
                ) : (
                    <>
                        {/* Desktop table */}
                        <div className="hidden md:block rounded-xl border border-outline-variant/30 overflow-hidden bg-surface">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-surface-variant text-tertiary text-xs uppercase tracking-wide">
                                        <th className="text-left px-5 py-3 font-semibold">Airline</th>
                                        <th className="text-left px-5 py-3 font-semibold">IATA / ICAO</th>
                                        <th className="text-left px-5 py-3 font-semibold">Website</th>
                                        <th className="text-left px-5 py-3 font-semibold">Status</th>
                                        <th className="text-left px-5 py-3 font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-outline-variant/20">
                                    {data?.content.map(airline => (
                                        <tr key={airline.Id ?? airline.id} className="hover:bg-surface-variant/40 transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    {airline.logoUrl ? (
                                                        <img
                                                            src={airline.logoUrl}
                                                            alt={airline.name}
                                                            className="w-8 h-8 rounded-md object-contain bg-white p-0.5"
                                                        />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                                                            <span className="text-xs font-bold text-primary">
                                                                {airline.iataCode?.slice(0, 2)}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-semibold text-on-surface">{airline.name}</p>
                                                        {airline.alias && <p className="text-xs text-tertiary">{airline.alias}</p>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="font-mono text-xs bg-surface-variant px-2 py-1 rounded mr-1">{airline.iataCode}</span>
                                                {airline.icaoCode && <span className="font-mono text-xs bg-surface-variant px-2 py-1 rounded">{airline.icaoCode}</span>}
                                            </td>
                                            <td className="px-5 py-4">
                                                {airline.website ? (
                                                    <a
                                                        href={airline.website}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-primary hover:underline flex items-center gap-1 text-xs"
                                                    >
                                                        <Globe className="w-3 h-3" />
                                                        {airline.website.replace(/^https?:\/\//, '')}
                                                    </a>
                                                ) : (
                                                    <span className="text-tertiary text-xs">—</span>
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

                        {/* Mobile cards */}
                        <div className="md:hidden space-y-3">
                            {data?.content.map(airline => (
                                <div
                                    key={airline.Id ?? airline.id}
                                    className="rounded-xl border border-outline-variant/30 bg-surface p-4 space-y-3"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            {airline.logoUrl ? (
                                                <img src={airline.logoUrl} alt={airline.name} className="w-9 h-9 rounded-md object-contain bg-white p-0.5" />
                                            ) : (
                                                <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center">
                                                    <span className="text-xs font-bold text-primary">{airline.iataCode?.slice(0, 2)}</span>
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-semibold text-on-surface text-sm">{airline.name}</p>
                                                <p className="text-xs text-tertiary font-mono">{airline.iataCode} · {airline.icaoCode}</p>
                                            </div>
                                        </div>
                                        <StatusBadge status={airline.status} />
                                    </div>
                                    <AirlineActions airline={airline} onDone={handleStatusUpdate} />
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {data && data.totalPages > 1 && (
                            <div className="mt-6 flex items-center justify-between">
                                <p className="text-sm text-tertiary">
                                    Page {data.number + 1} of {data.totalPages}
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        className="h-9 px-3 rounded-lg bg-surface-variant text-tertiary cursor-pointer flex items-center gap-1"
                                        isDisabled={page === 0}
                                        onPress={() => setPage(p => p - 1)}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                        Prev
                                    </Button>
                                    <Button
                                        size="sm"
                                        className="h-9 px-3 rounded-lg bg-surface-variant text-tertiary cursor-pointer flex items-center gap-1"
                                        isDisabled={page >= data.totalPages - 1}
                                        onPress={() => setPage(p => p + 1)}
                                    >
                                        Next
                                        <ChevronRight className="w-4 h-4" />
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
