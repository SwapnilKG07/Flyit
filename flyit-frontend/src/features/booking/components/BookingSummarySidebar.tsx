import React from 'react'
import type { FlightInstanceResponse } from '../../../types'
import { Card, Typography } from '@heroui/react'
import { Plane, PlaneTakeoff } from 'lucide-react'
import { formatDate, formatTime, getDayOffset, getDuration } from '../../../utils'

interface BookingSummarySidebarProps {
     flightInstance?: FlightInstanceResponse | null,
     passengerCount: string,
     currentTotal: number
}

const BookingSummarySidebar: React.FC<BookingSummarySidebarProps> = ({ flightInstance, passengerCount, currentTotal }) => {

     if (!flightInstance)
          return (
               <Card variant='secondary' className='rounded-md bg-surface shadow-sm p-6 sticky top-24'>
                    <Typography type='body' className='text-primary'>
                         Booking Summary
                    </Typography>
               </Card>)



     const dayOffset = getDayOffset(flightInstance.departureDateTime, flightInstance.arrivalDateTime);

     return (
          <div className='bg-surface border border-outline-variant/40 shadow-sm rounded-xl p-6 sticky top-24'>
               <Typography type='h3' className='font-bold mb-1'>
                    Booking Summary
               </Typography>
               <Typography type='body' className='text-outline mb-6'>
                    {flightInstance.departureAirport.city.name} ({flightInstance.departureAirport.iataCode}) to {flightInstance.arrivalAirport.city.name} ({flightInstance.arrivalAirport.iataCode})
               </Typography>
               <Card className="bg-background border border-outline-variant/30 rounded-md shadow-sm p-4 w-full">
                    {/* TOP ROW: Times & Route */}
                    <div className="flex flex-row items-center justify-between">

                         {/* Left side: Departure */}
                         <div className="flex flex-col items-center">
                              <Typography type="h1" className="text-primary text-3xl font-bold tracking-tight">
                                   {formatTime(flightInstance.departureDateTime)}
                              </Typography>
                              <Typography type="body" className="text-outline font-semibold text-xs mt-1">
                                   {flightInstance.departureAirport.iataCode}
                              </Typography>
                         </div>
                         {/* Middle: The Dashed Line & Airplane */}
                         <div className="flex-1 flex flex-row items-center mx-4">
                              <div className="flex-1 border-t-2 border-dashed border-outline-variant/50"></div>
                              <Plane className="w-5 h-5 text-outline-variant mx-2 rotate-45" />
                              <div className="flex-1 border-t-2 border-dashed border-outline-variant/50"></div>
                         </div>
                         {/* Right side: Arrival & +1 Indicator */}
                         <div className="flex flex-col items-center">
                              <div className="flex items-start">
                                   <Typography type="h1" className="text-primary text-3xl font-bold tracking-tight">
                                        {formatTime(flightInstance.arrivalDateTime)}
                                   </Typography>
                                   {/* Only show +1 if the arrival is on a different day */}
                                   {dayOffset > 0 && (
                                        <span className="text-primary text-xs font-bold ml-1 mt-1">
                                             +{dayOffset}
                                        </span>
                                   )}
                              </div>
                              <Typography type="body" className="text-outline font-semibold text-xs mt-1">
                                   {flightInstance.arrivalAirport.iataCode}
                              </Typography>
                         </div>

                    </div>
                    {/* DIVIDER */}
                    <div className="w-full border-t border-outline-variant/30 my-4"></div>
                    {/* BOTTOM ROW: Details */}
                    <div className="flex flex-row items-center justify-center gap-1">
                         <Typography type="body" className="text-on-surface-variant text-sm font-medium">
                              Date: {formatDate(flightInstance.departureDateTime)}
                         </Typography>
                         <span className="text-on-surface-variant text-sm mx-1">•</span>
                         <Typography type="body" className="text-on-surface-variant text-sm font-medium">
                              Direct
                         </Typography>
                         <span className="text-on-surface-variant text-sm mx-1">•</span>
                         <Typography type="body" className="text-on-surface-variant text-sm font-medium">
                              {getDuration(flightInstance.departureDateTime, flightInstance.arrivalDateTime)}
                         </Typography>
                    </div>
               </Card>


          </div>
     )
}

export default BookingSummarySidebar