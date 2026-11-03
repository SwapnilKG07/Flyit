import React from 'react'
import type { PassengerRequest } from '../../../types'
import PassengerDetailsForm from './PassengerDetailsForm'
import { Accordion, Typography } from '@heroui/react'
import { ChevronDown, User } from 'lucide-react'

interface PassengerDetailsProps {
     passengers: PassengerRequest[];
     onPassengerChange: (index: number, field: keyof PassengerRequest, value: string) => void;
}

const PassengerDetails: React.FC<PassengerDetailsProps> = ({
     passengers,
     onPassengerChange
}) => {

     return (
          <div className="w-full">
               <Typography type="h1" className="text-3xl font-bold">Passenger Details</Typography>
               <Typography type="body" className="text-outline mb-6">Please enter the details for the passengers.</Typography>

               <Accordion 
                    className="w-full flex flex-col gap-4" 
                    hideSeparator
                    defaultExpandedKeys={['passenger-0']}
               >
                    {
                         passengers.map((passenger, index) => {
                              const passengerName = passenger.firstName || passenger.lastName 
                                   ? `${passenger.firstName} ${passenger.lastName}`.trim() 
                                   : `Passenger ${index + 1}`;

                              const metaInfo = [
                                   index === 0 ? 'Primary Passenger' : `Passenger ${index + 1}`,
                                   passenger.gender ? (passenger.gender.charAt(0).toUpperCase() + passenger.gender.slice(1).toLowerCase()) : null,
                                   passenger.age ? `${passenger.age} yrs` : null
                              ].filter(Boolean).join(' • ');

                              return (
                                   <Accordion.Item 
                                        key={index} 
                                        id={`passenger-${index}`}
                                        className="bg-surface border border-outline-variant/40 rounded-xl shadow-xs overflow-hidden transition-all duration-200"
                                   >
                                        <Accordion.Heading>
                                             <Accordion.Trigger className="w-full px-5 py-4 flex items-center justify-between hover:bg-surface-variant/20 transition-colors cursor-pointer text-start">
                                                  <div className="flex items-center gap-3.5">
                                                       <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                                            <User className="w-5 h-5" />
                                                       </div>
                                                       <div className="flex flex-col text-left">
                                                            <Typography type='body' className='font-bold text-base text-foreground'>
                                                                 {passengerName}
                                                            </Typography>
                                                            <span className="text-xs text-outline font-medium">
                                                                 {metaInfo}
                                                            </span>
                                                       </div>
                                                  </div>
                                                  <Accordion.Indicator className="text-outline transition-transform duration-200">
                                                       <ChevronDown className="w-5 h-5" />
                                                  </Accordion.Indicator>
                                             </Accordion.Trigger>
                                        </Accordion.Heading>
                                        <Accordion.Panel>
                                             <Accordion.Body className="border-t border-outline-variant/20 px-6 py-5 bg-surface">
                                                  <PassengerDetailsForm 
                                                       index={index}
                                                       passengerRequest={passenger} 
                                                       onChange={(field, value) => onPassengerChange(index, field, value)}
                                                  />
                                             </Accordion.Body>
                                        </Accordion.Panel>
                                   </Accordion.Item>
                              )
                         })
                    }
               </Accordion>

          </div>
     )
}

export default PassengerDetails