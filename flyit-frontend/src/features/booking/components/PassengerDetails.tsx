import React from 'react'
import type { PassengerRequest } from '../../../types'
import PassengerDetailsForm from './PassengerDetailsForm'
import { Accordion, Typography } from '@heroui/react'
import { ChevronDown } from 'lucide-react'
import { Person } from '@gravity-ui/icons'

interface PassengerDetailsProps {
     passengers: PassengerRequest[];
     onPassengerChange: (index: number, field: keyof PassengerRequest, value: string) => void;
}

const PassengerDetails: React.FC<PassengerDetailsProps> = ({
     passengers,
     onPassengerChange
}) => {

     return (
          <div>
               <Typography type="h1" className="text-3xl font-bold">Passenger Details</Typography>
               <Typography type="body" className="text-outline mb-6">Please enter the details for the passengers.</Typography>

               <Accordion className="w-full max-w" variant='surface'>
                    {
                         passengers.map((passenger, index) => {
                              return <Accordion.Item key={index} id={`passenger-${index}`}>
                                   <Accordion.Heading>
                                        <Accordion.Trigger>
                                             <span className="me-3 size-4 shrink-0 text-muted"><Person /></span>
                                             <Typography type='body' className='font-bold' >
                                                  {passenger.firstName || passenger.lastName ? `${passenger.firstName} ${passenger.lastName}` : `Passenger ${index + 1}`}
                                             </Typography>
                                             <Accordion.Indicator>
                                                  <ChevronDown />
                                             </Accordion.Indicator>
                                        </Accordion.Trigger>
                                   </Accordion.Heading>
                                   <Accordion.Panel>
                                        <Accordion.Body>
                                             <PassengerDetailsForm 
                                                  index={index}
                                                  passengerRequest={passenger} 
                                                  onChange={(field, value) => onPassengerChange(index, field, value)}
                                             />
                                        </Accordion.Body>
                                   </Accordion.Panel>
                              </Accordion.Item>
                         })
                    }
               </Accordion>

          </div>
     )
}

export default PassengerDetails