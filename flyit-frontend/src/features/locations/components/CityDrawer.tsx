import React from 'react';
import { Button, Modal } from '@heroui/react';
import { Building2, X } from 'lucide-react';
import CityForm from './CityForm';
import type { CityResponse } from '../../../api/locationApi';

interface CityDrawerProps {
    cityData: CityResponse | null;
    isOpen: boolean;
    onClose: (needRefresh: boolean) => void;
}

const CityDrawer: React.FC<CityDrawerProps> = ({ cityData, isOpen, onClose }) => {
    const isEditMode = !!cityData;

    return (
        <Modal
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (!open) {
                    onClose(false);
                }
            }}
        >
            <Modal.Backdrop className="bg-scrim/50 backdrop-blur-xs">
                <Modal.Container>
                    <Modal.Dialog className="w-[660px] max-w-[95vw] bg-surface rounded-2xl shadow-2xl border border-outline-variant/30 overflow-hidden flex flex-col my-auto">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-6 py-4.5 border-b border-outline-variant/30 bg-surface shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                    <Building2 className="w-5 h-5" />
                                </div>
                                <div>
                                    <Modal.Heading className="text-lg font-bold text-foreground block">
                                        {isEditMode ? `Edit City: ${cityData?.name}` : 'Add New City'}
                                    </Modal.Heading>
                                    <span className="text-xs text-outline block mt-0.5">
                                        {isEditMode ? 'Update city details and timezone configuration' : 'Register a new metropolitan city destination'}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => onClose(false)}
                                className="p-2 rounded-xl text-outline hover:text-foreground hover:bg-surface-variant transition-colors cursor-pointer"
                                aria-label="Close dialog"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <Modal.Body className="p-6 overflow-y-auto max-h-[72vh]">
                            {isOpen && (
                                <CityForm
                                    key={cityData ? `edit-${cityData.id}` : 'new'}
                                    initialData={cityData}
                                    onSubmit={onClose}
                                />
                            )}
                        </Modal.Body>

                        {/* Modal Footer */}
                        <Modal.Footer className="flex items-center justify-end gap-3 px-6 py-4 border-t border-outline-variant/30 bg-surface">
                            <Button
                                variant="secondary"
                                className="rounded-xl px-4 h-10 text-xs sm:text-sm font-semibold cursor-pointer border border-outline-variant/30"
                                onPress={() => onClose(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                className="rounded-xl px-5 h-10 text-xs sm:text-sm font-bold bg-primary text-on-primary hover:bg-primary/90 cursor-pointer shadow-xs"
                                type="submit"
                                form="city-form"
                            >
                                {isEditMode ? 'Update City' : 'Create City'}
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
};

export default CityDrawer;
