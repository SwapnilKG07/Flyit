import React from 'react';
import { Button, Drawer, Typography } from '@heroui/react';
import AirportForm from './AirportForm';
import type { AirportResponse } from '../../../types';

interface AirportDrawerProps {
    airportData: AirportResponse | null;
    preselectedCityId?: number | null;
    isOpen: boolean;
    onClose: (needRefresh: boolean) => void;
}

const AirportDrawer: React.FC<AirportDrawerProps> = ({
    airportData,
    preselectedCityId,
    isOpen,
    onClose,
}) => {
    const isEditMode = !!airportData;

    return (
        <Drawer
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (!open) {
                    onClose(false);
                }
            }}
        >
            <Drawer.Backdrop>
                <Drawer.Content placement="right">
                    <Drawer.Dialog className="h-full w-140 max-w-[90vw] flex flex-col">
                        <Drawer.Header className="pb-3 border-b border-outline-variant/30">
                            <Drawer.Heading>
                                <Typography type="h4">
                                    {isEditMode ? `Edit Airport: ${airportData?.iataCode}` : 'Add New Airport'}
                                </Typography>
                            </Drawer.Heading>
                        </Drawer.Header>

                        <Drawer.Body className="flex-1 overflow-y-auto py-4">
                            {isOpen && (
                                <AirportForm
                                    key={airportData ? `edit-${airportData.id}` : 'new'}
                                    initialData={airportData}
                                    preselectedCityId={preselectedCityId}
                                    onSubmit={onClose}
                                />
                            )}
                        </Drawer.Body>

                        <Drawer.Footer className="flex justify-end gap-2 border-t border-outline-variant/30 pt-3">
                            <Button
                                variant="secondary"
                                className="rounded-md"
                                onPress={() => onClose(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                className="rounded-md"
                                type="submit"
                                form="airport-form"
                            >
                                {isEditMode ? 'Update Airport' : 'Create Airport'}
                            </Button>
                        </Drawer.Footer>
                    </Drawer.Dialog>
                </Drawer.Content>
            </Drawer.Backdrop>
        </Drawer>
    );
};

export default AirportDrawer;
