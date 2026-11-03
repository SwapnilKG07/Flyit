import FlyitLogo from '../../../components/ui/FlyitLogo';
import React from 'react';
import { Modal, Button, Typography } from '@heroui/react';
import type { BookingResponse } from '../../../types';
import { formatDate, formatTime, getDayOffset, getDuration } from '../../../utils';
import { Plane, Copy, Printer, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface ETicketModalProps {
     isOpen: boolean;
     onClose: () => void;
     booking: BookingResponse | null;
}

export const ETicketModal: React.FC<ETicketModalProps> = ({ isOpen, onClose, booking }) => {
     const [copied, setCopied] = React.useState(false);

     if (!booking) return null;

     const flight = booking.flightInstance;
     const dayOffset = flight ? getDayOffset(flight.departureDateTime, flight.arrivalDateTime) : 0;

     const handleCopyRef = () => {
          navigator.clipboard.writeText(booking.bookingReference);
          setCopied(true);
          toast.success('Booking Reference copied to clipboard!');
          setTimeout(() => setCopied(false), 2000);
     };

     const handlePrint = () => {
          window.print();
     };

     return (
          <Modal
               isOpen={isOpen}
               onOpenChange={(open) => !open && onClose()}
          >
               <Modal.Backdrop>
                    <Modal.Container>
                         <Modal.Dialog className="w-[680px] max-w-[95vw] overflow-hidden bg-surface p-0 rounded-2xl shadow-2xl border border-outline-variant/30">
                              
                              {/* Modal Header */}
                              <Modal.Header className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/30 bg-surface-variant/30 print:hidden">
                                   <div className="flex items-center gap-2">
                                        <FlyitLogo size="sm" variant="emblem" />
                                        <div>
                                             <Modal.Heading>
                                                  <span className="font-bold text-lg text-foreground">
                                                       E-Ticket Receipt
                                                  </span>
                                             </Modal.Heading>
                                             <p className="text-xs text-outline">Official Flight Confirmation</p>
                                        </div>
                                   </div>
                                   <div className="flex items-center gap-2">
                                        <Button
                                             variant="outline"
                                             size="sm"
                                             className="rounded-md text-xs font-semibold flex items-center gap-1.5 h-8 px-3 border-outline-variant cursor-pointer"
                                             onPress={handlePrint}
                                        >
                                             <Printer className="w-3.5 h-3.5" />
                                             <span>Print / PDF</span>
                                        </Button>
                                        <button
                                             type="button"
                                             onClick={onClose}
                                             className="text-outline hover:text-foreground p-1 rounded-md transition-colors cursor-pointer"
                                        >
                                             <X className="w-5 h-5" />
                                        </button>
                                   </div>
                              </Modal.Header>

                              {/* Modal Body - The Printable Ticket */}
                              <Modal.Body className="p-3 sm:p-6 overflow-y-auto max-h-[80vh]">
                                   <div id="e-ticket-card" className="border border-outline-variant/40 rounded-xl bg-background overflow-hidden shadow-sm">
                                        
                                        {/* Ticket Top Banner */}
                                        <div className="bg-primary text-on-primary px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                                             <div>
                                                  <div className="flex items-center gap-2">
                                                       <FlyitLogo size="sm" variant="monochrome" />
                                                       <span className="text-xs font-semibold px-2 py-0.5 rounded bg-on-primary/20 uppercase tracking-wider">
                                                            {flight?.airlineName || 'Aviation'}
                                                       </span>
                                                  </div>
                                                  <p className="text-xs text-on-primary/80 mt-0.5">
                                                       Flight {flight?.flightNumber || 'FL-101'} • {flight?.aircraftModal || 'Boeing 737'}
                                                  </p>
                                             </div>

                                             <div className="text-right">
                                                  <span className="text-[11px] uppercase tracking-wider text-on-primary/80 block">
                                                       Booking Status
                                                  </span>
                                                  <span className="inline-block bg-success text-on-primary text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider mt-0.5">
                                                       {booking.status}
                                                  </span>
                                             </div>
                                        </div>

                                        {/* Ticket Reference & Cabin Details */}
                                        <div className="p-6 border-b border-outline-variant/30 flex flex-wrap items-center justify-between gap-4 bg-surface/50">
                                             <div>
                                                  <span className="text-xs font-bold text-outline uppercase tracking-wider block mb-1">
                                                       Booking Reference (PNR)
                                                  </span>
                                                  <div className="flex items-center gap-2">
                                                       <span className="text-2xl font-bold tracking-widest text-primary font-mono">
                                                            {booking.bookingReference}
                                                       </span>
                                                       <button
                                                            type="button"
                                                            onClick={handleCopyRef}
                                                            className="text-primary hover:bg-primary/10 p-1 rounded transition-colors print:hidden cursor-pointer"
                                                            title="Copy Reference"
                                                       >
                                                            {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                                                       </button>
                                                  </div>
                                             </div>

                                             <div className="text-right">
                                                  <span className="text-xs font-bold text-outline uppercase tracking-wider block mb-1">
                                                       Cabin Class
                                                  </span>
                                                  <span className="bg-primary/10 text-primary text-sm font-bold px-3 py-1 rounded-md uppercase tracking-wider inline-block">
                                                       {booking.seatClass}
                                                  </span>
                                             </div>
                                        </div>

                                        {/* Flight Timeline */}
                                        {flight && (
                                             <div className="p-4 sm:p-6 border-b border-outline-variant/30 bg-surface">
                                                  <div className="flex items-center justify-between">
                                                       {/* Departure */}
                                                       <div className="flex flex-col items-start min-w-[70px] sm:min-w-[100px]">
                                                            <span className="text-2xl sm:text-3xl font-bold text-foreground">
                                                                 {formatTime(flight.departureDateTime)}
                                                            </span>
                                                            <span className="text-xl font-bold text-primary mt-0.5">
                                                                 {flight.departureAirport.iataCode}
                                                            </span>
                                                            <span className="text-xs text-outline">
                                                                 {flight.departureAirport.city?.name || flight.departureAirport.name}
                                                            </span>
                                                            <span className="text-xs font-medium text-on-surface-variant mt-2">
                                                                 {formatDate(flight.departureDateTime)}
                                                            </span>
                                                       </div>

                                                       {/* Middle Graphic */}
                                                       <div className="flex-1 flex flex-col items-center px-1 sm:px-4">
                                                            <span className="text-xs text-outline font-semibold mb-1">
                                                                 {getDuration(flight.departureDateTime, flight.arrivalDateTime)}
                                                            </span>
                                                            <div className="flex items-center w-full max-w-[160px]">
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
                                                                 <span className="text-2xl sm:text-3xl font-bold text-foreground">
                                                                      {formatTime(flight.arrivalDateTime)}
                                                                 </span>
                                                                 {dayOffset > 0 && (
                                                                      <span className="text-primary text-xs font-bold ml-1">+{dayOffset}</span>
                                                                 )}
                                                            </div>
                                                            <span className="text-xl font-bold text-primary mt-0.5">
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
                                        )}

                                        {/* Passengers & Seats Section */}
                                        <div className="p-6 bg-surface">
                                             <Typography type="h4" className="text-sm font-bold text-outline uppercase tracking-wider mb-3">
                                                  Passenger & Seat Assignment
                                             </Typography>

                                             <div className="divide-y divide-outline-variant/20 rounded-lg border border-outline-variant/30 overflow-hidden">
                                                  {booking.passengers.map((p, idx) => (
                                                       <div key={p.id || idx} className="p-3.5 flex items-center justify-between bg-surface-variant/20 hover:bg-surface-variant/40 transition-colors">
                                                            <div className="flex items-center gap-3">
                                                                 <div className="w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                                                                      {idx + 1}
                                                                 </div>
                                                                 <div>
                                                                      <p className="text-sm font-bold text-foreground">
                                                                           {p.firstName} {p.lastName}
                                                                      </p>
                                                                      <p className="text-xs text-outline mt-0.5">
                                                                           {p.gender} {p.age ? `• ${p.age} yrs` : ''} {p.documentNumber ? `• ID: ${p.documentNumber}` : ''}
                                                                      </p>
                                                                 </div>
                                                            </div>

                                                            <div className="text-right">
                                                                 <span className="text-[11px] text-outline block">Seat</span>
                                                                 <span className="text-base font-bold text-primary font-mono">
                                                                      {p.seatCode || 'Assigned at check-in'}
                                                                 </span>
                                                            </div>
                                                       </div>
                                                  ))}
                                             </div>
                                        </div>

                                        {/* Ticket Footer / Barcode */}
                                        <div className="p-6 bg-surface-variant/30 border-t border-outline-variant/30 flex flex-wrap items-center justify-between gap-4">
                                             <div>
                                                  <span className="text-xs text-outline block">Total Paid</span>
                                                  <span className="text-2xl font-bold text-primary">
                                                       ₹ {booking.totalPrice?.toLocaleString('en-IN') || 0}
                                                  </span>
                                             </div>

                                             {/* Aesthetic Barcode Line */}
                                             <div className="flex flex-col items-end">
                                                  <div className="h-8 flex items-center gap-1 opacity-60">
                                                       {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 4, 1, 2, 3, 1, 2, 4, 1, 3].map((w, idx) => (
                                                            <div 
                                                                 key={idx} 
                                                                 className="h-full bg-foreground" 
                                                                 style={{ width: `${w * 1.5}px` }} 
                                                            />
                                                       ))}
                                                  </div>
                                                  <span className="text-[10px] font-mono text-outline mt-1 uppercase tracking-widest">
                                                       FLYIT-{booking.bookingReference}
                                                  </span>
                                             </div>
                                        </div>

                                   </div>
                              </Modal.Body>

                              {/* Modal Footer */}
                              <Modal.Footer className="flex justify-end gap-3 px-6 py-4 border-t border-outline-variant/30 bg-surface print:hidden">
                                   <Button
                                        variant="outline"
                                        className="rounded-md font-semibold text-sm cursor-pointer"
                                        onPress={onClose}
                                   >
                                        Close
                                   </Button>
                                   <Button
                                        variant="primary"
                                        className="rounded-md bg-primary text-on-primary font-bold text-sm px-6 flex items-center gap-2 cursor-pointer"
                                        onPress={handlePrint}
                                   >
                                        <Printer className="w-4 h-4" />
                                        <span>Download E-Ticket (PDF)</span>
                                   </Button>
                              </Modal.Footer>

                         </Modal.Dialog>
                    </Modal.Container>
               </Modal.Backdrop>
          </Modal>
     );
};

export default ETicketModal;
