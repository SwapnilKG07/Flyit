import React from 'react';
import type { AircraftRequest } from '../../../types';
import { Button, Drawer, Typography } from '@heroui/react';
import AircraftForm from './AircraftForm';

interface AircraftDrawerProps {
     aircraftData: AircraftRequest | null;
     aircraftId: number | null;
     onClose: (needRefresh: boolean) => void;
     isOpen: boolean;
}

const AircraftDrawer: React.FC<AircraftDrawerProps> = ({
     aircraftData,
     aircraftId,
     onClose,
     isOpen,
}) => {
     const isEditMode = aircraftId !== null;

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
                         <Drawer.Dialog className="h-full w-162.5 max-w-[90vw] flex flex-col">

                              <Drawer.Header className="pb-3">
                                   <Drawer.Heading>
                                        <Typography type="h3">
                                             {isEditMode ? 'Edit Aircraft' : 'Create Aircraft'}
                                        </Typography>
                                   </Drawer.Heading>
                              </Drawer.Header>

                              <Drawer.Body className="flex-1 overflow-y-auto">
                                   {isOpen && (
                                        <AircraftForm
                                             key={aircraftId ? `edit-${aircraftId}` : 'new'}
                                             initialData={aircraftData}
                                             aircraftId={aircraftId}
                                             onSubmit={onClose}
                                        />
                                   )}
                              </Drawer.Body>

                              <Drawer.Footer className="flex justify-end gap-2">
                                   <Button
                                        variant="secondary"
                                        className='rounded-md'
                                        onPress={() => onClose(false)}
                                   >
                                        Cancel
                                   </Button>

                                   <Button
                                        variant="primary"
                                        className='rounded-md'
                                        type="submit"
                                        form="aircraft-form"
                                   >
                                        {isEditMode ? 'Save Changes' : 'Register Aircraft'}
                                   </Button>
                              </Drawer.Footer>
                         </Drawer.Dialog>
                    </Drawer.Content>
               </Drawer.Backdrop>
          </Drawer>
     );
};

export default AircraftDrawer;
