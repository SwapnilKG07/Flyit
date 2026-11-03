import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import AppNavbar from '../../components/layout/AppNavbar';
import { bookingApi } from '../../api/bookingApi';
import type { BookingResponse } from '../../types';
import ETicketModal from '../../features/booking/components/ETicketModal';
import CancelBookingModal from '../../features/booking/components/CancelBookingModal';
import { Card, Button, Input, TextField, Label, Typography } from '@heroui/react';
import { formatDate, formatTime, getDayOffset, getDuration } from '../../utils';
import FlyitLogo from '../../components/ui/FlyitLogo';
import { Search, Ticket, Plane, Users, Printer, ArrowRight, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const ManageBooking: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const initialPnr = searchParams.get('pnr') || '';
    const [pnr, setPnr] = useState(initialPnr);
    const [lastName, setLastName] = useState('');
    const [loading, setLoading] = useState(false);
    const [booking, setBooking] = useState<BookingResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isETicketOpen, setIsETicketOpen] = useState(false);
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    const handleConfirmCancel = async () => {
        if (!booking) return;
        setCancelling(true);
        try {
            const updated = await bookingApi.cancelBookingByReference(booking.bookingReference, lastName);
            setBooking(updated);
            setIsCancelOpen(false);
            toast.success(`Booking ${booking.bookingReference} has been successfully cancelled.`);
        } catch (err: any) {
            const msg = err?.response?.data?.message || err?.message || 'Failed to cancel booking.';
            toast.error(msg);
        } finally {
            setCancelling(false);
        }
    };

    const handleSearch = async (targetPnr?: string) => {
        const queryPnr = (targetPnr || pnr).trim().toUpperCase();
        if (!queryPnr) {
            toast.error('Please enter a booking reference (PNR).');
            return;
        }

        setLoading(true);
        setError(null);
        setBooking(null);

        try {
            const data = await bookingApi.getBookingByReference(queryPnr);
            
            // Optional Last Name validation if provided
            if (lastName.trim() && data.passengers && data.passengers.length > 0) {
                const matches = data.passengers.some(
                    p => p.lastName.toLowerCase() === lastName.trim().toLowerCase()
                );
                if (!matches) {
                    setError(`No passenger with last name "${lastName}" found for booking ${queryPnr}.`);
                    setLoading(false);
                    return;
                }
            }

            setBooking(data);
            setSearchParams({ pnr: queryPnr });
            toast.success(`Booking ${queryPnr} retrieved!`);
        } catch (err: any) {
            const msg = err?.response?.data?.message || 'Booking reference not found. Please verify your PNR code.';
            setError(msg);
            toast.error('No reservation found for this reference.');
        } finally {
            setLoading(false);
        }
    };

    // Auto-search if PNR was passed in URL query parameter
    useEffect(() => {
        if (initialPnr) {
            handleSearch(initialPnr);
        }
    }, []);

    const flight = booking?.flightInstance;
    const dayOffset = flight ? getDayOffset(flight.departureDateTime, flight.arrivalDateTime) : 0;

    return (
        <div className="min-h-screen bg-background pb-20">
            <AppNavbar />

            <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-10">
                {/* Header Banner */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 text-primary mb-3">
                        <Ticket className="w-6 h-6" />
                    </div>
                    <Typography type="h1" className="text-3xl sm:text-4xl font-bold text-foreground">
                        Manage Your Booking
                    </Typography>
                    <p className="text-sm sm:text-base text-outline max-w-lg mx-auto mt-2">
                        Look up reservations, view seat assignments, and download official printable E-Tickets using your PNR.
                    </p>
                </div>

                {/* PNR Search Card */}
                <Card className="bg-surface border border-outline-variant/40 rounded-2xl p-6 sm:p-8 shadow-sm mb-8">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSearch();
                        }}
                        className="flex flex-col gap-5"
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <TextField className="w-full flex flex-col gap-1">
                                <Label className="text-sm font-bold text-foreground">
                                    Booking Reference (PNR) *
                                </Label>
                                <Input
                                    value={pnr}
                                    onChange={(e) => setPnr(e.target.value.toUpperCase())}
                                    placeholder="e.g. FLY-9A4B2C"
                                    className="font-mono tracking-wider uppercase h-11"
                                    autoFocus
                                />
                                <span className="text-[11px] text-outline">
                                    Found on your email confirmation or SMS receipt.
                                </span>
                            </TextField>

                            <TextField className="w-full flex flex-col gap-1">
                                <Label className="text-sm font-bold text-foreground">
                                    Passenger Last Name <span className="text-outline font-normal">(Optional)</span>
                                </Label>
                                <Input
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="e.g. Sharma"
                                    className="h-11"
                                />
                                <span className="text-[11px] text-outline">
                                    Used for extra passenger verification.
                                </span>
                            </TextField>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                            <span className="text-xs text-outline hidden sm:inline">
                                Need help? Your PNR is a unique 6–10 character code.
                            </span>

                            <Button
                                type="submit"
                                variant="primary"
                                isDisabled={loading || !pnr.trim()}
                                className="w-full sm:w-auto px-8 h-11 bg-primary text-on-primary font-bold rounded-lg cursor-pointer hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-xs"
                            >
                                <Search className="w-4 h-4" />
                                <span>{loading ? 'Searching...' : 'Find My Booking'}</span>
                            </Button>
                        </div>
                    </form>
                </Card>

                {/* Error Banner */}
                {error && (
                    <div className="bg-danger/10 border border-danger/30 rounded-xl p-5 mb-8 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm font-bold text-danger">Booking Not Found</p>
                            <p className="text-xs text-outline mt-1">{error}</p>
                            <p className="text-xs text-outline mt-2">
                                Tip: If you were logged in when booking, you can also view all your trips in{' '}
                                <button
                                    onClick={() => navigate('/my-bookings')}
                                    className="text-primary font-bold hover:underline cursor-pointer"
                                >
                                    My Bookings
                                </button>
                                .
                            </p>
                        </div>
                    </div>
                )}

                {/* Retrieved Booking Display */}
                {booking && flight && (
                    <Card className="bg-surface border border-outline-variant/40 rounded-2xl p-6 sm:p-8 shadow-md">
                        {/* Status & PNR Header */}
                        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-outline-variant/30">
                            <div className="flex items-center gap-3">
                                <FlyitLogo size="md" variant="emblem" />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-lg text-foreground">
                                            {flight.airlineName}
                                        </span>
                                        <span className="text-xs bg-primary/10 text-primary font-bold px-2.5 py-0.5 rounded uppercase">
                                            {booking.seatClass}
                                        </span>
                                    </div>
                                    <p className="text-xs text-outline mt-0.5">
                                        Flight {flight.flightNumber} • {flight.aircraftModal}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <span className="text-[11px] font-bold text-outline uppercase tracking-wider block">
                                        Booking Reference
                                    </span>
                                    <span className="font-mono font-bold text-xl text-primary tracking-widest">
                                        {booking.bookingReference}
                                    </span>
                                </div>
                                <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 ${
                                    booking.status === 'CONFIRMED'
                                        ? 'bg-success/15 text-success border border-success/30'
                                        : booking.status === 'CANCELLED'
                                        ? 'bg-danger/15 text-danger border border-danger/30'
                                        : 'bg-outline-variant/20 text-outline'
                                }`}>
                                    {booking.status === 'CONFIRMED' && <CheckCircle2 className="w-3.5 h-3.5" />}
                                    {booking.status === 'CANCELLED' && <XCircle className="w-3.5 h-3.5" />}
                                    {booking.status}
                                </span>
                            </div>
                        </div>

                        {/* Route Timeline */}
                        <div className="py-6 border-b border-outline-variant/30">
                            <div className="flex items-center justify-between mx-2 sm:mx-6">
                                {/* Departure */}
                                <div className="flex flex-col items-start min-w-[70px] sm:min-w-[100px]">
                                    <span className="text-2xl sm:text-4xl font-bold text-foreground">
                                        {formatTime(flight.departureDateTime)}
                                    </span>
                                    <span className="text-lg sm:text-xl font-bold text-primary mt-0.5">
                                        {flight.departureAirport.iataCode}
                                    </span>
                                    <span className="text-xs text-outline">
                                        {flight.departureAirport.city?.name || flight.departureAirport.name}
                                    </span>
                                    <span className="text-xs font-medium text-on-surface-variant mt-2">
                                        {formatDate(flight.departureDateTime)}
                                    </span>
                                </div>

                                {/* Timeline Line */}
                                <div className="flex-1 flex flex-col items-center px-2 sm:px-6">
                                    <span className="text-xs text-outline font-semibold mb-1">
                                        {getDuration(flight.departureDateTime, flight.arrivalDateTime)}
                                    </span>
                                    <div className="flex items-center w-full max-w-[180px]">
                                        <div className="w-2 h-2 rounded-full border-2 border-primary bg-background"></div>
                                        <div className="flex-1 border-t-2 border-dashed border-outline-variant"></div>
                                        <Plane className="w-4 h-4 text-primary mx-1 rotate-45" />
                                        <div className="flex-1 border-t-2 border-dashed border-outline-variant"></div>
                                        <div className="w-2 h-2 rounded-full border-2 border-primary bg-primary"></div>
                                    </div>
                                    <span className="text-[11px] font-semibold text-secondary mt-1">Non-stop</span>
                                </div>

                                {/* Arrival */}
                                <div className="flex flex-col items-end min-w-[70px] sm:min-w-[100px] text-right">
                                    <div className="flex items-start">
                                        <span className="text-2xl sm:text-4xl font-bold text-foreground">
                                            {formatTime(flight.arrivalDateTime)}
                                        </span>
                                        {dayOffset > 0 && (
                                            <span className="text-primary text-xs font-bold ml-1">+{dayOffset}</span>
                                        )}
                                    </div>
                                    <span className="text-lg sm:text-xl font-bold text-primary mt-0.5">
                                        {flight.arrivalAirport.iataCode}
                                    </span>
                                    <span className="text-xs text-outline">
                                        {flight.arrivalAirport.city?.name || flight.arrivalAirport.name}
                                    </span>
                                    <span className="text-xs font-medium text-on-surface-variant mt-2">
                                        {formatDate(flight.arrivalDateTime)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Passenger Details & Seats */}
                        <div className="py-6 border-b border-outline-variant/30">
                            <span className="text-xs font-bold uppercase tracking-wider text-outline block mb-3 flex items-center gap-1.5">
                                <Users className="w-4 h-4 text-primary" /> Confirmed Passengers ({booking.passengers.length})
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {booking.passengers.map((passenger, idx) => (
                                    <div
                                        key={passenger.id || idx}
                                        className="p-3.5 bg-surface-variant/40 border border-outline-variant/30 rounded-xl flex items-center justify-between"
                                    >
                                        <div>
                                            <p className="font-bold text-sm text-foreground">
                                                {passenger.firstName} {passenger.lastName}
                                            </p>
                                            <p className="text-xs text-outline mt-0.5">
                                                {passenger.gender} • {passenger.age ? `${passenger.age} yrs` : 'Adult'}
                                                {passenger.documentNumber && ` • ID: ${passenger.documentNumber}`}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] text-outline font-semibold uppercase block">Seat</span>
                                            <span className="font-mono font-bold text-base text-primary bg-primary/10 px-2.5 py-0.5 rounded">
                                                {passenger.seatCode || 'Assigned'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Actions Footer */}
                        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div>
                                <span className="text-xs text-outline block">Total Fare Paid</span>
                                <span className="text-2xl font-bold text-primary">
                                    ₹ {booking.totalPrice?.toLocaleString('en-IN') || 0}
                                </span>
                            </div>

                            <div className="flex items-center gap-3 w-full sm:w-auto">
                                {booking.status === 'CONFIRMED' && (
                                    <Button
                                        variant="outline"
                                        className="flex-1 sm:flex-initial border-danger/30 text-danger hover:bg-danger/10 font-bold rounded-lg px-4 h-11 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                                        onPress={() => setIsCancelOpen(true)}
                                    >
                                        <XCircle className="w-4 h-4" />
                                        <span>Cancel Reservation</span>
                                    </Button>
                                )}
                                <Button
                                    variant="secondary"
                                    className="flex-1 sm:flex-initial bg-surface-variant text-foreground font-bold rounded-lg px-4 h-11 flex items-center justify-center gap-2 cursor-pointer hover:bg-outline-variant/40"
                                    onPress={() => setIsETicketOpen(true)}
                                >
                                    <Printer className="w-4 h-4" />
                                    <span>Print E-Ticket</span>
                                </Button>

                                <Button
                                    variant="primary"
                                    className="flex-1 sm:flex-initial bg-primary text-on-primary font-bold rounded-lg px-5 h-11 flex items-center justify-center gap-2 cursor-pointer hover:bg-primary/90"
                                    onPress={() => navigate('/')}
                                >
                                    <span>Book Flights</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                )}
            </main>

            {/* Printable E-Ticket Modal */}
            <ETicketModal
                isOpen={isETicketOpen}
                onClose={() => setIsETicketOpen(false)}
                booking={booking}
            />

            {/* Cancel Booking Confirmation Modal */}
            <CancelBookingModal
                isOpen={isCancelOpen}
                onClose={() => setIsCancelOpen(false)}
                booking={booking}
                onConfirmCancel={handleConfirmCancel}
                loading={cancelling}
            />
        </div>
    );
};

export default ManageBooking;
