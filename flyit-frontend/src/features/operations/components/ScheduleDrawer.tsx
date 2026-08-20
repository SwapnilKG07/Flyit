import React, { useState } from 'react';
import { Button, Drawer } from '@heroui/react';
import { ScheduleForm } from './ScheduleForm';

interface ScheduleDrawerProps {
     flightId: number;
     onClose: (needRefresh: boolean) => void;
     isOpen: boolean;
}

export const ScheduleDrawer: React.FC<ScheduleDrawerProps> = ({
     flightId,
     onClose,
     isOpen
}) => {
     const [isSubmitting, setIsSubmitting] = useState(false);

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
                         <Drawer.Dialog className="h-full flex flex-col w-[500px] max-w-[90vw]">
                              
                              <Drawer.Header className="pb-0 pt-6">
                    <Drawer.Heading>
                        <span className="font-bold text-xl text-foreground">
                            Create New Schedule
                        </span>
                    </Drawer.Heading>
                              </Drawer.Header>

                              <Drawer.Body className="flex-1 overflow-y-auto px-6">
                                   {isOpen && (
                                        <ScheduleForm
                                             initialData={null}
                                             flightId={flightId}
                                             onSubmit={onClose}
                                             setIsSubmitting={setIsSubmitting}
                                        />
                                   )}
                              </Drawer.Body>

                              <Drawer.Footer className="flex justify-end gap-3 pt-4 pb-6">
                                   <Button
                                        variant="outline"
                                        className='rounded-md border-outline-variant text-on-surface-variant'
                                        onPress={() => onClose(false)}
                                   >
                                        Cancel
                                   </Button>

                                   <Button
                                        variant="primary"
                                        className='rounded-md bg-primary text-on-primary px-6'
                                        type="submit"
                                        form="schedule-form"
                                        isPending={isSubmitting}
                                   >
                                        Save Schedule
                                   </Button>
                              </Drawer.Footer>
                              
                         </Drawer.Dialog>
                    </Drawer.Content>
               </Drawer.Backdrop>
          </Drawer>
     );
};
