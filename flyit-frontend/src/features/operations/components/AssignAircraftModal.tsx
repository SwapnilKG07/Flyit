import React, { useEffect, useState } from 'react';
import {
    Modal,
    Button,
    Spinner,
    Typography,
} from '@heroui/react';
import { Plane, Users, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useGetAircrafts } from '../hooks/aircraftOperations';
import { useAssignAircraft } from '../hooks/instanceOperations';
import type { FlightInstanceResponse } from '../../../types';

interface AssignAircraftModalProps {
    isOpen: boolean;
    onClose: () => void;
    instance: FlightInstanceResponse | null;
    onSuccess: () => void;
}

export const AssignAircraftModal: React.FC<AssignAircraftModalProps> = ({
    isOpen,
    onClose,
    instance,
    onSuccess
}) => {
    const { aircrafts, loading: loadingAircrafts } = useGetAircrafts();
    const { assignAircraft, loading: isAssigning } = useAssignAircraft();

    const [selectedAircraftId, setSelectedAircraftId] = useState<number | null>(null);

    useEffect(() => {
        if (!isOpen) {
            setSelectedAircraftId(null);
        } else if (instance?.aircraftId) {
            setSelectedAircraftId(instance.aircraftId);
        }
    }, [isOpen, instance]);

    const handleAssign = async () => {
        if (!instance || !selectedAircraftId) return;

        try {
            await assignAircraft(instance.id, selectedAircraftId);
            toast.success("Aircraft assigned and seat map generated successfully!");
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error("Failed to assign aircraft", error);
            toast.error(error?.response?.data?.message || "Failed to assign aircraft");
        }
    };

    // Filter to only show active available aircraft
    const availableAircrafts = aircrafts.filter(a => a.status === 'ACTIVE' && a.isOperational);

    return (
        <Modal
            isOpen={isOpen}
            onOpenChange={(open) => !open && onClose()}
        >
            <Modal.Backdrop>
                <Modal.Container>
                    <Modal.Dialog className="w-[600px] max-w-[90vw]">
                        <Modal.Header className="flex flex-col gap-1 pb-4">
                            <Modal.Heading>
                                <Typography type="h4" className="text-foreground">Assign Aircraft to Flight</Typography>
                            </Modal.Heading>
                            {instance && (
                                <p className="text-sm font-normal text-on-surface-variant">
                                    {instance.departureAirport.iataCode} to {instance.arrivalAirport.iataCode} • {new Date(instance.departureDateTime).toLocaleDateString()}
                                </p>
                            )}
                        </Modal.Header>
                        <Modal.Body className="py-6">
                            {loadingAircrafts ? (
                                <div className="flex justify-center items-center py-12">
                                    <Spinner size="lg" />
                                </div>
                            ) : availableAircrafts.length === 0 ? (
                                <div className="text-center py-8 text-on-surface-variant">
                                    <Plane className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    <p>No operational aircraft available in your fleet.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2">
                                    {availableAircrafts.map((aircraft) => {
                                        // Handle potential casing issues from backend JSON serialization
                                        const aircraftId = aircraft.id ?? (aircraft as any).Id;

                                        return (
                                            <div
                                                key={aircraftId}
                                                onClick={() => setSelectedAircraftId(aircraftId)}
                                                className={`
                                                relative cursor-pointer border rounded-md p-4 transition-all
                                                ${selectedAircraftId === aircraftId
                                                        ? 'border-primary bg-primary/5 shadow-sm'
                                                        : 'border-outline-variant bg-surface hover:border-primary/40'
                                                    }
                                            `}
                                            >
                                                {selectedAircraftId === aircraftId && (
                                                    <div className="absolute top-4 right-4 text-primary">
                                                        <CheckCircle2 className="w-5 h-5 fill-primary text-on-primary" />
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-3 mb-3">
                                                    <div className="bg-primary/10 p-2 rounded-lg text-primary">
                                                        <Plane className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-semibold text-foreground text-sm">{aircraft.model}</h4>
                                                        <p className="text-xs text-on-surface-variant">{aircraft.code}</p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between text-xs mt-4 pt-3 border-t border-outline-variant/50">
                                                    <div className="flex items-center gap-1.5 text-on-surface-variant">
                                                        <Users className="w-3.5 h-3.5" />
                                                        <span>{aircraft.totalSeats} Seats</span>
                                                    </div>
                                                    <div className="font-medium text-foreground">
                                                        {aircraft.manufacturer}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </Modal.Body>
                        <Modal.Footer className="flex justify-end gap-3 pt-6 border-t border-outline-variant">
                            <Button
                                variant="outline"
                                onPress={onClose}
                                className="rounded-md border-outline-variant font-medium"
                            >
                                Cancel
                            </Button>
                            <Button
                                className="bg-primary text-on-primary rounded-md font-medium px-6"
                                onPress={handleAssign}
                                isDisabled={!selectedAircraftId}
                                isPending={isAssigning}
                            >
                                Assign & Generate Seats
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
};
