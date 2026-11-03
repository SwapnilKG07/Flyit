import React, { useState } from 'react';
import { Button, Input, Spinner, Typography } from '@heroui/react';
import { useParams } from 'react-router-dom';
import { useGetInstancesByFlightId, useCancelInstance } from '../hooks/instanceOperations';
import { Pencil, Plus, Trash2, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { InstanceDrawer } from './InstanceDrawer';
import { AssignAircraftModal } from './AssignAircraftModal';
import type { FlightInstanceResponse } from '../../../types';

const formatDate = (dateString: string) => {
    if (!dateString) return '--';
    const date = new Date(dateString);
    return (
        <div className="flex flex-col">
            <span>{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })},</span>
            <span>{date.getFullYear()}</span>
        </div>
    );
};

const formatTimeAndAirport = (dateTimeString: string, airportCode: string) => {
    if (!dateTimeString) return '--:--';
    const time = new Date(dateTimeString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    return (
        <div className="flex flex-col">
            <span>{time}</span>
            <span className="text-on-surface-variant text-xs">{airportCode}</span>
        </div>
    );
};

const getStatusStyle = (status: string) => {
    switch (status) {
        case 'BOARDING': return { bg: 'bg-secondary/10', text: 'text-secondary' };
        case 'SCHEDULED': return { bg: 'bg-default-200', text: 'text-default-500' };
        case 'DELAYED': return { bg: 'bg-red-100', text: 'text-red-700' };
        case 'CANCELLED': return { bg: 'bg-red-100', text: 'text-red-700' };
        case 'LANDED':
        case 'ARRIVED':
        case 'COMPLETED': return { bg: 'bg-green-100', text: 'text-green-700' };
        default: return { bg: 'bg-default-100', text: 'text-default-500' };
    }
};

const getProgressBarColor = (status: string) => {
    if (status === 'DELAYED' || status === 'CANCELLED') return 'bg-red-400';
    return 'bg-primary';
};

const getProgressBarBgColor = (status: string) => {
    if (status === 'DELAYED' || status === 'CANCELLED') return 'bg-red-100';
    return 'bg-default-200';
};

export const FlightInstancesTab: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const flightId = id ? parseInt(id, 10) : undefined;
    const [filterDate, setFilterDate] = useState('');
    const [upcomingOnly, setUpcomingOnly] = useState(true);
    const [page, setPage] = useState(0);

    const { instances, loading, error, refetch } = useGetInstancesByFlightId(
        flightId,
        filterDate,
        filterDate ? false : upcomingOnly,
        page,
        10
    );
    const { cancelInstance } = useCancelInstance();
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    // Assignment Modal State
    const [assignModalInstance, setAssignModalInstance] = useState<FlightInstanceResponse | null>(null);

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilterDate(e.target.value);
        setPage(0);
    };

    const handleClearDate = () => {
        setFilterDate('');
        setPage(0);
    };

    const handleToggleUpcoming = (value: boolean) => {
        setUpcomingOnly(value);
        setFilterDate('');
        setPage(0);
    };

    return (
        <div className="flex flex-col gap-6 py-2">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                    <Typography type="h4">
                        {filterDate ? `Instances on ${filterDate}` : upcomingOnly ? "Upcoming Instances" : "All Instances"}
                    </Typography>
                    <div className="flex items-center bg-surface-variant/40 rounded-lg p-1 border border-outline-variant/40">
                        <button
                            type="button"
                            onClick={() => handleToggleUpcoming(true)}
                            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                upcomingOnly && !filterDate
                                    ? 'bg-primary text-on-primary shadow-xs'
                                    : 'text-on-surface-variant hover:text-foreground'
                            }`}
                        >
                            Upcoming
                        </button>
                        <button
                            type="button"
                            onClick={() => handleToggleUpcoming(false)}
                            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                !upcomingOnly && !filterDate
                                    ? 'bg-primary text-on-primary shadow-xs'
                                    : 'text-on-surface-variant hover:text-foreground'
                            }`}
                        >
                            All Flights
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                        <Input
                            type="date"
                            value={filterDate}
                            onChange={handleDateChange}
                            variant="secondary"
                            className="w-44 rounded-md"
                        />
                        {filterDate && (
                            <Button
                                size="sm"
                                variant="outline"
                                onPress={handleClearDate}
                                className="h-9 px-2 text-xs rounded-md border-outline-variant hover:bg-surface-variant/50"
                                aria-label="Clear date filter"
                            >
                                <X className="w-3.5 h-3.5" />
                            </Button>
                        )}
                    </div>
                    <Button
                        className="bg-primary text-on-primary font-medium rounded-md"
                        onPress={() => setIsDrawerOpen(true)}
                    >
                        <Plus className="w-4 h-4" /> Add Manual Instance
                    </Button>
                </div>
            </div>

            <InstanceDrawer
                flightId={flightId!}
                isOpen={isDrawerOpen}
                onClose={(needRefresh) => {
                    setIsDrawerOpen(false);
                    if (needRefresh) refetch();
                }}
            />

            <div className="border border-outline-variant shadow-sm rounded-md overflow-hidden bg-surface">
                <table className="w-full text-left text-sm">
                    <thead className="bg-surface-variant/30 text-[11px] font-bold text-on-surface-variant uppercase border-b border-outline-variant">
                        <tr>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Departure</th>
                            <th className="px-6 py-4">Arrival</th>
                            <th className="px-6 py-4">Duration</th>
                            <th className="px-6 py-4">Seats Available</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                        {loading && (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center">
                                    <Spinner />
                                </td>
                            </tr>
                        )}

                        {error && (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-danger bg-danger-50">
                                    {error}
                                </td>
                            </tr>
                        )}

                        {!loading && !error && (!instances?.content || instances.content.length === 0) && (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-default-500">
                                    No flight instances found.
                                </td>
                            </tr>
                        )}

                        {!loading && instances?.content && instances.content.map((instance) => {
                            const depAirport = instance.departureAirport?.iataCode || 'DEP';
                            const arrAirport = instance.arrivalAirport?.iataCode || 'ARR';
                            const statusStyle = getStatusStyle(instance.status);
                            const fillPercentage = instance.totalSeats > 0
                                ? Math.round((instance.availableSeats / instance.totalSeats) * 100)
                                : 0;

                            return (
                                <tr key={instance.id} className="hover:bg-default-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-foreground font-medium">
                                        {formatDate(instance.departureDateTime)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                                        {formatTimeAndAirport(instance.departureDateTime, depAirport)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                                        {formatTimeAndAirport(instance.arrivalDateTime, arrAirport)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap font-medium text-foreground">
                                        {instance.formatedDuration || '--'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {instance.totalSeats > 0 ? (
                                            <div className="flex items-center gap-4">
                                                <div className={`w-24 h-2 rounded-full overflow-hidden ${getProgressBarBgColor(instance.status)}`}>
                                                    <div
                                                        className={`h-full ${getProgressBarColor(instance.status)} rounded-full`}
                                                        style={{ width: `${fillPercentage}%` }}
                                                    ></div>
                                                </div>
                                                <span className={`text-sm font-medium ${instance.status === 'DELAYED' || instance.status === 'CANCELLED' ? 'text-danger' : 'text-foreground'}`}>
                                                    {instance.availableSeats}/{instance.totalSeats}
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="text-warning-500 italic text-xs font-semibold">No Aircraft</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase ${statusStyle.bg} ${statusStyle.text}`}>
                                            {instance.status}
                                        </div>
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className="flex items-center justify-center gap-3 text-on-surface-variant">
                                            <button
                                                className="hover:text-primary transition-colors cursor-pointer"
                                                onClick={() => setAssignModalInstance(instance)}
                                                title="Assign Aircraft / Layout"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                className="hover:text-danger transition-colors cursor-pointer"
                                                onClick={async () => {
                                                    if (window.confirm('Are you sure you want to cancel this flight instance?')) {
                                                        await cancelInstance(instance.id);
                                                        refetch();
                                                    }
                                                }}
                                                title="Cancel Instance"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {/* Pagination Controls */}
                {instances && instances.totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-3 border-t border-outline-variant bg-surface-variant/10">
                        <p className="text-xs text-on-surface-variant">
                            Showing page <span className="font-semibold text-foreground">{page + 1}</span> of{' '}
                            <span className="font-semibold text-foreground">{instances.totalPages}</span> ({instances.totalElements} total instances)
                        </p>
                        <div className="flex items-center gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                isDisabled={page === 0}
                                onPress={() => setPage((p) => Math.max(0, p - 1))}
                                className="h-8 px-3 rounded-md border-outline-variant text-xs cursor-pointer"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" /> Prev
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                isDisabled={page >= instances.totalPages - 1}
                                onPress={() => setPage((p) => p + 1)}
                                className="h-8 px-3 rounded-md border-outline-variant text-xs cursor-pointer"
                            >
                                Next <ChevronRight className="w-3.5 h-3.5" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <AssignAircraftModal
                isOpen={!!assignModalInstance}
                onClose={() => setAssignModalInstance(null)}
                instance={assignModalInstance}
                onSuccess={() => {
                    refetch();
                }}
            />
        </div>
    );
};
