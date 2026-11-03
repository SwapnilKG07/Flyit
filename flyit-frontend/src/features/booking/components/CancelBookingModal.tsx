import React from 'react';
import { Modal, Button } from '@heroui/react';
import type { BookingResponse } from '../../../types';
import { formatDate, formatTime } from '../../../utils';
import { AlertTriangle, X, Plane } from 'lucide-react';

interface CancelBookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    booking: BookingResponse | null;
    onConfirmCancel: () => Promise<void>;
    loading: boolean;
}

export const CancelBookingModal: React.FC<CancelBookingModalProps> = ({
    isOpen,
    onClose,
    booking,
    onConfirmCancel,
    loading
}) => {
    if (!booking) return null;

    const flight = booking.flightInstance;

    return (
        <Modal
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (!open && !loading) onClose();
            }}
        >
            <Modal.Backdrop>
                <Modal.Container>
                    <Modal.Dialog className="w-[520px] max-w-[95vw] overflow-hidden bg-surface p-0 rounded-2xl shadow-2xl border border-outline-variant/30">
                        {/* Header */}
                        <Modal.Header className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/30 bg-danger/5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-danger/10 text-danger flex items-center justify-center shrink-0">
                                    <AlertTriangle className="w-5 h-5" />
                                </div>
                                <div>
                                    <Modal.Heading>
                                        <span className="font-bold text-lg text-foreground">
                                            Cancel Booking
                                        </span>
                                    </Modal.Heading>
                                    <p className="text-xs text-outline">PNR: {booking.bookingReference}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                disabled={loading}
                                onClick={onClose}
                                className="text-outline hover:text-foreground p-1 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </Modal.Header>

                        {/* Body */}
                        <Modal.Body className="p-6 flex flex-col gap-5">
                            <div className="p-3.5 bg-danger/10 border border-danger/25 rounded-xl text-xs text-danger leading-relaxed">
                                <p className="font-bold mb-1">Are you sure you want to cancel this flight reservation?</p>
                                <p className="text-danger/90">
                                    This action cannot be undone. All assigned seats will be released immediately and returned to the airline seat pool for other passengers.
                                </p>
                            </div>

                            {/* Booking summary card */}
                            <div className="bg-surface-variant/30 border border-outline-variant/40 rounded-xl p-4 flex flex-col gap-3">
                                <div className="flex items-center justify-between text-xs pb-3 border-b border-outline-variant/30">
                                    <div>
                                        <span className="font-bold text-foreground block text-sm">
                                            {flight?.airlineName || 'Airline'} • Flight {flight?.flightNumber || 'FL'}
                                        </span>
                                        <span className="text-outline">
                                            {flight?.departureDateTime ? formatDate(flight.departureDateTime) : ''}
                                        </span>
                                    </div>
                                    <span className="font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded text-xs">
                                        {booking.seatClass}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-base text-foreground">
                                            {flight?.departureAirport.iataCode}
                                        </span>
                                        <span className="text-outline text-xs">
                                            {flight?.departureDateTime ? formatTime(flight.departureDateTime) : ''}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-outline">
                                        <div className="w-8 border-t border-dashed border-outline-variant"></div>
                                        <Plane className="w-3.5 h-3.5 text-primary rotate-45" />
                                        <div className="w-8 border-t border-dashed border-outline-variant"></div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-outline text-xs">
                                            {flight?.arrivalDateTime ? formatTime(flight.arrivalDateTime) : ''}
                                        </span>
                                        <span className="font-bold text-base text-foreground">
                                            {flight?.arrivalAirport.iataCode}
                                        </span>
                                    </div>
                                </div>

                                {/* Passengers */}
                                <div className="pt-2 border-t border-outline-variant/30 flex items-center justify-between text-xs text-outline">
                                    <span>Passengers ({booking.passengers.length}):</span>
                                    <span className="font-semibold text-foreground truncate max-w-[220px]">
                                        {booking.passengers.map(p => `${p.firstName} ${p.lastName}`).join(', ')}
                                    </span>
                                </div>

                                {/* Refund amount */}
                                <div className="pt-2 border-t border-outline-variant/30 flex items-center justify-between text-xs">
                                    <span className="font-medium text-outline">Refundable Amount:</span>
                                    <span className="font-bold text-sm text-foreground">
                                        ₹ {booking.totalPrice?.toLocaleString('en-IN') || 0}
                                    </span>
                                </div>
                            </div>

                            <p className="text-[11px] text-outline text-center">
                                Applicable refunds are processed to your original payment method within 5–7 business days.
                            </p>
                        </Modal.Body>

                        {/* Footer */}
                        <Modal.Footer className="flex items-center justify-end gap-3 px-6 py-4 border-t border-outline-variant/30 bg-surface-variant/20">
                            <Button
                                variant="outline"
                                isDisabled={loading}
                                onPress={onClose}
                                className="border-outline-variant text-foreground font-semibold px-4 h-10 rounded-md cursor-pointer"
                            >
                                Keep Reservation
                            </Button>
                            <Button
                                variant="primary"
                                isDisabled={loading}
                                onPress={onConfirmCancel}
                                className="bg-danger text-white font-bold px-5 h-10 rounded-md cursor-pointer hover:bg-danger/90 flex items-center gap-2 shadow-xs"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        <span>Cancelling...</span>
                                    </>
                                ) : (
                                    <span>Confirm Cancellation</span>
                                )}
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
};

export default CancelBookingModal;
