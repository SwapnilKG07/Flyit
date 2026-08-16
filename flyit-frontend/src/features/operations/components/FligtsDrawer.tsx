import React, { useState } from 'react'
import type { FlightRequest } from '../../../types';
import { Button, Drawer, Typography } from '@heroui/react';
import FlightForm from './FlightForm';

interface FlightsDrawerProps {
     flightData: FlightRequest | null;
     flightId: number | null;
     onClose: (needRefresh: boolean) => void;
     isOpen: boolean;
}
const FligtsDrawer: React.FC<FlightsDrawerProps> = ({
     flightData,
     flightId,
     onClose,
     isOpen
}) => {
     const isEditMode = flightId !== null;
     const [isSubmitting, setIsSubmitting] = useState(false);

     console.log(flightData);
     console.log(flightId);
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
                         <Drawer.Dialog className="h-full flex flex-col w-162.5 max-w-[90vw]">

                              <Drawer.Header className="pb-3">
                                   <Drawer.Heading>
                                        <Typography type="body" className="font-bold text-lg">
                                             {isEditMode ? 'Edit Flight' : 'Create Flight'}
                                        </Typography>
                                   </Drawer.Heading>
                              </Drawer.Header>

                              <Drawer.Body className="flex-1 overflow-y-auto">
                                   {isOpen && (
                                        <FlightForm
                                             key={flightId ? `edit-${flightId}` : 'new'}
                                             initialData={flightData}
                                             flightId={flightId}
                                             onSubmit={onClose}
                                             setIsSubmitting={setIsSubmitting}
                                        />
                                   )}
                              </Drawer.Body>

                              <Drawer.Footer className="flex justify-end gap-2">
                                   <Button
                                        variant="secondary"

                                        className='rounded-md text-tertiary'
                                        onPress={() => onClose(false)}
                                   >
                                        Cancel
                                   </Button>

                                   <Button
                                        variant="primary"
                                        className='rounded-md bg-primary text-on-primary'
                                        type="submit"
                                        form="flight-form"
                                        isPending={isSubmitting}
                                   >
                                        {isEditMode ? 'Save Changes' : 'Create Flight'}
                                   </Button>
                              </Drawer.Footer>
                         </Drawer.Dialog>
                    </Drawer.Content>
               </Drawer.Backdrop>
          </Drawer>
     )
}

export default FligtsDrawer
