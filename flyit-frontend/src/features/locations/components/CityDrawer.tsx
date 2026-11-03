import React from 'react';
import { Button, Drawer, Typography } from '@heroui/react';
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
                                    {isEditMode ? `Edit City: ${cityData?.name}` : 'Add New City'}
                                </Typography>
                            </Drawer.Heading>
                        </Drawer.Header>

                        <Drawer.Body className="flex-1 overflow-y-auto py-4">
                            {isOpen && (
                                <CityForm
                                    key={cityData ? `edit-${cityData.id}` : 'new'}
                                    initialData={cityData}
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
                                form="city-form"
                            >
                                {isEditMode ? 'Update City' : 'Create City'}
                            </Button>
                        </Drawer.Footer>
                    </Drawer.Dialog>
                </Drawer.Content>
            </Drawer.Backdrop>
        </Drawer>
    );
};

export default CityDrawer;
