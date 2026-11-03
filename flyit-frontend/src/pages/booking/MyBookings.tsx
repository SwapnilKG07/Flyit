import FlyitLogo from '../../components/ui/FlyitLogo';
import React, { useState, useMemo } from 'react';
import AppNavbar from '../../components/layout/AppNavbar';
import { useGetMyBookings, useCancelBooking } from '../../features/booking/hooks/useBookingOperations';
import CancelBookingModal from '../../features/booking/components/CancelBookingModal';
import toast from 'react-hot-toast';
import type { BookingResponse } from '../../types';
import ETicketModal from '../../features/booking/components/ETicketModal';
import { Button, Card, Typography, Input } from '@heroui/react';
import { formatDate, formatTime, getDayOffset, getDuration } from '../../utils';
import { useNavigate } from 'react-router-dom';
import { Plane, Ticket, Users, Printer, AlertCircle, RefreshCw, XCircle } from 'lucide-react';

const MyBookings: React.FC = () => {
     const navigate = useNavigate();
     const { bookings, loading, error, refetch } = useGetMyBookings();

     // Selected booking for viewing E-ticket modal
     const [selectedBooking, setSelectedBooking] = useState<BookingResponse | null>(null);
     const [isETicketOpen, setIsETicketOpen] = useState<boolean>(false);

     // Cancellation state
     const [cancellingBooking, setCancellingBooking] = useState<BookingResponse | null>(null);
     const { cancel, cancelling } = useCancelBooking();

     const handleConfirmCancel = async () => {
          if (!cancellingBooking) return;
          try {
               await cancel(cancellingBooking.id);
               toast.success(`Booking ${cancellingBooking.bookingReference} has been successfully cancelled.`);
               setCancellingBooking(null);
               refetch();
          } catch (err: any) {
               const msg = err?.response?.data?.message || err?.message || 'Failed to cancel booking.';
               toast.error(msg);
          }
     };

     // Search and filter state
     const [searchQuery, setSearchQuery] = useState<string>('');
     const [statusFilter, setStatusFilter] = useState<'ALL' | 'UPCOMING' | 'PAST'>('ALL');

     const handleOpenETicket = (booking: BookingResponse) => {
          setSelectedBooking(booking);
          setIsETicketOpen(true);
     };

     const filteredBookings = useMemo(() => {
          return bookings.filter(b => {
               // Text search on PNR, passenger names, or airline
               const q = searchQuery.trim().toLowerCase();
               const matchesSearch = !q || 
                    b.bookingReference.toLowerCase().includes(q) ||
                    (b.flightInstance?.airlineName && b.flightInstance.airlineName.toLowerCase().includes(q)) ||
                    (b.flightInstance?.departureAirport.iataCode && b.flightInstance.departureAirport.iataCode.toLowerCase().includes(q)) ||
                    (b.flightInstance?.arrivalAirport.iataCode && b.flightInstance.arrivalAirport.iataCode.toLowerCase().includes(q)) ||
                    b.passengers.some(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(q));

               if (!matchesSearch) return false;

               // Filter by upcoming / past based on departure date
               if (statusFilter === 'ALL') return true;
               
               if (b.flightInstance?.departureDateTime) {
                    const depDate = new Date(b.flightInstance.departureDateTime).getTime();
                    const now = Date.now();
                    if (statusFilter === 'UPCOMING') return depDate >= now;
                    if (statusFilter === 'PAST') return depDate < now;
               }

               return true;
          });
     }, [bookings, searchQuery, statusFilter]);

     return (
          <div className="min-h-screen bg-background pb-20">
               <AppNavbar />

               <main className="w-full max-w-6xl mx-auto px-4 md:px-margin-desktop pt-8">
                    
                    {/* Page Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                         <div>
                              <div className="flex items-center gap-2.5 mb-1">
                                   <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                                        <Ticket className="w-5 h-5" />
                                   </div>
                                   <Typography type="h1" className="text-2xl md:text-3xl font-bold text-foreground">
                                        My Bookings
                                   </Typography>
                              </div>
                              <p className="text-sm text-outline">
                                   Manage your flight reservations, view seat assignments, and download E-Tickets.
                              </p>
                         </div>

                         <Button
                              variant="primary"
                              className="bg-primary text-on-primary font-bold rounded-md px-5 h-11 flex items-center gap-2 shadow-xs cursor-pointer self-start md:self-auto"
                              onPress={() => navigate('/')}
                         >
                              <Plane className="w-4 h-4" />
                              <span>Book a Flight</span>
                         </Button>
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
                         
                         {/* Filter Tabs */}
                         <div className="flex items-center overflow-x-auto max-w-full bg-surface border border-outline-variant/40 rounded-lg p-1 shadow-xs">
                              {(['ALL', 'UPCOMING', 'PAST'] as const).map((tab) => (
                                   <button
                                        key={tab}
                                        type="button"
                                        onClick={() => setStatusFilter(tab)}
                                        className={`px-3 sm:px-4 py-1.5 rounded-md text-xs font-semibold sm:font-bold whitespace-nowrap transition-all cursor-pointer ${
                                             statusFilter === tab
                                                  ? 'bg-primary text-on-primary shadow-xs'
                                                  : 'text-outline hover:text-foreground'
                                        }`}
                                   >
                                        {tab === 'ALL' ? 'All Bookings' : tab === 'UPCOMING' ? 'Upcoming' : 'Past Flights'}
                                   </button>
                              ))}
                         </div>

                         {/* Search Input */}
                         <div className="w-full sm:w-72">
                              <Input
                                   placeholder="Search by PNR, City, Passenger..."
                                   value={searchQuery}
                                   onChange={(e) => setSearchQuery(e.target.value)}
                                   className="w-full h-10 text-sm bg-surface"
                              />
                         </div>
                    </div>

                    {/* Loading State */}
                    {loading && (
                         <div className="flex flex-col items-center justify-center py-24 bg-surface rounded-2xl border border-outline-variant/30 shadow-xs">
                              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                              <p className="text-outline text-sm font-medium">Fetching your bookings...</p>
                         </div>
                    )}

                    {/* Error State */}
                    {!loading && error && (
                         <div className="flex flex-col items-center justify-center py-16 bg-surface rounded-2xl border border-danger/30 text-center px-4">
                              <div className="w-12 h-12 rounded-xl bg-danger/10 text-danger flex items-center justify-center mb-3">
                                   <AlertCircle className="w-6 h-6" />
                              </div>
                              <p className="text-base font-bold text-danger mb-1">Failed to load bookings</p>
                              <p className="text-sm text-outline max-w-md mb-5">{error}</p>
                              <Button
                                   variant="primary"
                                   className="bg-primary text-on-primary font-bold rounded-md px-5 flex items-center gap-2 cursor-pointer"
                                   onPress={() => refetch()}
                              >
                                   <RefreshCw className="w-4 h-4" />
                                   <span>Try Again</span>
                              </Button>
                         </div>
                    )}

                    {/* Empty State */}
                    {!loading && !error && filteredBookings.length === 0 && (
                         <div className="flex flex-col items-center justify-center py-20 bg-surface rounded-2xl border border-outline-variant/30 text-center px-4">
                              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                                   <Ticket className="w-8 h-8" />
                              </div>
                              <Typography type="h3" className="text-xl font-bold text-foreground mb-1">
                                   {searchQuery ? 'No matching bookings found' : 'No bookings yet'}
                              </Typography>
                              <p className="text-sm text-outline max-w-md mb-6">
                                   {searchQuery
                                        ? `No reservations matched your query "${searchQuery}". Check the PNR code or passenger name.`
                                        : 'You haven’t booked any flights yet. Ready to embark on your next trip?'}
                              </p>
                              {searchQuery ? (
                                   <Button
                                        variant="outline"
                                        className="rounded-md border-outline-variant font-bold text-sm cursor-pointer"
                                        onPress={() => setSearchQuery('')}
                                   >
                                        Clear Search
                                   </Button>
                              ) : (
                                   <Button
                                        variant="primary"
                                        className="bg-primary text-on-primary font-bold rounded-md px-6 py-2.5 text-sm cursor-pointer"
                                        onPress={() => navigate('/')}
                                   >
                                        Explore Flights
                                   </Button>
                              )}
                         </div>
                    )}

                    {/* Bookings List */}
                    {!loading && !error && filteredBookings.length > 0 && (
                         <div className="flex flex-col gap-5">
                              {filteredBookings.map((booking) => {
                                   const flight = booking.flightInstance;
                                   const dayOffset = flight ? getDayOffset(flight.departureDateTime, flight.arrivalDateTime) : 0;
                                   const isConfirmed = booking.status === 'CONFIRMED';

                                   return (
                                        <Card
                                             key={booking.id}
                                             className="w-full bg-surface border border-outline-variant/40 rounded-2xl p-4 sm:p-6 shadow-xs hover:border-primary/40 transition-all"
                                        >
                                             {/* Top Row: Airline, PNR, Status */}
                                             <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-outline-variant/30">
                                                  <div className="flex items-center gap-3">
                                                       <FlyitLogo size="md" variant="emblem" />
                                                       <div>
                                                            <div className="flex items-center gap-2">
                                                                 <span className="font-bold text-base text-foreground">
                                                                      {flight?.airlineName || 'Airline'}
                                                                 </span>
                                                                 <span className="text-xs bg-surface-variant text-on-surface-variant font-semibold px-2 py-0.5 rounded">
                                                                      {booking.seatClass}
                                                                 </span>
                                                            </div>
                                                            <p className="text-xs text-outline mt-0.5">
                                                                 Flight {flight?.flightNumber || 'FL'} • {flight?.aircraftModal || 'Jet'}
                                                            </p>
                                                       </div>
                                                  </div>

                                                  <div className="flex items-center gap-3">
                                                       <div className="text-right">
                                                            <span className="text-[11px] font-bold text-outline uppercase tracking-wider block">
                                                                 PNR Reference
                                                            </span>
                                                            <span className="font-mono font-bold text-base text-primary tracking-wider">
                                                                 {booking.bookingReference}
                                                            </span>
                                                       </div>
                                                       <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 ${
                                                            isConfirmed 
                                                                 ? 'bg-success/15 text-success border border-success/30' 
                                                                 : booking.status === 'CANCELLED'
                                                                 ? 'bg-danger/15 text-danger border border-danger/30'
                                                                 : 'bg-outline-variant/20 text-outline'
                                                       }`}>
                                                            {booking.status === 'CANCELLED' && <XCircle className="w-3.5 h-3.5" />}
                                                            {booking.status}
                                                       </span>
                                                  </div>
                                             </div>

                                             {/* Middle Row: Flight Route Timeline */}
                                             <div className="py-5 border-b border-outline-variant/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                                  
                                                  {/* Route graphics */}
                                                  <div className="flex items-center gap-6 sm:gap-10 flex-1">
                                                       {/* Departure */}
                                                       <div className="flex flex-col">
                                                            <span className="text-2xl sm:text-3xl font-bold text-foreground">
                                                                 {flight ? formatTime(flight.departureDateTime) : '--:--'}
                                                            </span>
                                                            <span className="text-lg font-bold text-primary">
                                                                 {flight?.departureAirport.iataCode || '---'}
                                                            </span>
                                                            <span className="text-xs text-outline">
                                                                 {flight?.departureAirport.city?.name || flight?.departureAirport.name}
                                                            </span>
                                                            <span className="text-xs font-medium text-on-surface-variant mt-1">
                                                                 {flight ? formatDate(flight.departureDateTime) : ''}
                                                            </span>
                                                       </div>

                                                       {/* Center Path */}
                                                       <div className="flex-1 max-w-[140px] flex flex-col items-center">
                                                            <span className="text-xs text-outline font-semibold mb-1">
                                                                 {flight ? getDuration(flight.departureDateTime, flight.arrivalDateTime) : ''}
                                                            </span>
                                                            <div className="flex items-center w-full">
                                                                 <div className="w-1.5 h-1.5 rounded-full bg-outline-variant"></div>
                                                                 <div className="flex-1 border-t-2 border-dashed border-outline-variant/60"></div>
                                                                 <Plane className="w-4 h-4 text-primary mx-1 rotate-45" />
                                                                 <div className="flex-1 border-t-2 border-dashed border-outline-variant/60"></div>
                                                                 <div className="w-1.5 h-1.5 rounded-full bg-outline-variant"></div>
                                                            </div>
                                                            <span className="text-[11px] font-semibold text-secondary mt-1">Non-stop</span>
                                                       </div>

                                                       {/* Arrival */}
                                                       <div className="flex flex-col">
                                                            <div className="flex items-start">
                                                                 <span className="text-2xl sm:text-3xl font-bold text-foreground">
                                                                      {flight ? formatTime(flight.arrivalDateTime) : '--:--'}
                                                                 </span>
                                                                 {dayOffset > 0 && (
                                                                      <span className="text-primary text-xs font-bold ml-1">+{dayOffset}</span>
                                                                 )}
                                                            </div>
                                                            <span className="text-lg font-bold text-primary">
                                                                 {flight?.arrivalAirport.iataCode || '---'}
                                                            </span>
                                                            <span className="text-xs text-outline">
                                                                 {flight?.arrivalAirport.city?.name || flight?.arrivalAirport.name}
                                                            </span>
                                                            <span className="text-xs font-medium text-on-surface-variant mt-1">
                                                                 {flight ? formatDate(flight.arrivalDateTime) : ''}
                                                            </span>
                                                       </div>
                                                  </div>

                                                  {/* Passengers & Assigned Seats Summary */}
                                                  <div className="bg-surface-variant/30 rounded-xl p-3.5 border border-outline-variant/30 w-full md:w-auto md:min-w-[240px]">
                                                       <span className="text-xs font-bold uppercase tracking-wider text-outline block mb-1.5 flex items-center gap-1.5">
                                                            <Users className="w-3.5 h-3.5" /> Passengers ({booking.passengers.length})
                                                       </span>
                                                       <div className="flex flex-col gap-1 max-h-24 overflow-y-auto pr-1">
                                                            {booking.passengers.map((p, idx) => (
                                                                 <div key={p.id || idx} className="flex items-center justify-between text-xs">
                                                                      <span className="font-semibold text-foreground truncate max-w-[140px]">
                                                                           {p.firstName} {p.lastName}
                                                                      </span>
                                                                      <span className="font-mono font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                                                                           {p.seatCode || 'Seat N/A'}
                                                                      </span>
                                                                 </div>
                                                            ))}
                                                       </div>
                                                  </div>
                                             </div>

                                             {/* Bottom Row: Price & Actions */}
                                             <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
                                                  <div>
                                                       <span className="text-xs text-outline block">Total Paid</span>
                                                       <span className="text-xl font-bold text-primary">
                                                            ₹ {booking.totalPrice?.toLocaleString('en-IN') || 0}
                                                       </span>
                                                  </div>

                                                  <div className="flex items-center gap-3">
                                                       <Button
                                                            variant="primary"
                                                            className="bg-primary text-on-primary font-bold rounded-md px-5 h-10 flex items-center gap-2 cursor-pointer shadow-xs"
                                                            onPress={() => handleOpenETicket(booking)}
                                                        >
                                                            <Printer className="w-4 h-4" />
                                                            <span>View E-Ticket</span>
                                                       </Button>
                                                  </div>
                                             </div>
                                        </Card>
                                   );
                              })}
                         </div>
                    )}
               </main>

               {/* E-Ticket Modal */}
               <ETicketModal
                    isOpen={isETicketOpen}
                    onClose={() => setIsETicketOpen(false)}
                    booking={selectedBooking}
               />

               {/* Cancel Booking Confirmation Modal */}
               <CancelBookingModal
                    isOpen={!!cancellingBooking}
                    onClose={() => setCancellingBooking(null)}
                    booking={cancellingBooking}
                    onConfirmCancel={handleConfirmCancel}
                    loading={cancelling}
               />
          </div>
     );
};

export default MyBookings;
