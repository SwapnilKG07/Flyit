import React from 'react'
import type { FlightInstanceResponse, FlightSeatResponse } from '../../../types'
import { Button, Card, Typography } from '@heroui/react'
import { Plane, User, Armchair, Luggage, CreditCard, CheckCircle2 } from 'lucide-react'
import { formatDate, formatTime, getDayOffset, getDuration } from '../../../utils'

interface BookingSummarySidebarProps {
     flightInstance?: FlightInstanceResponse | null,
     currentTotal: number,
     flightFare?: number,
     ancillaryTotal?: number,
     currentStep: number
     selectedSeats: FlightSeatResponse[]; // Pass the full array!
     maxPassengers: number;
     isCurrentStepCompleted: boolean
     moveToNextStep: (stepNo: number) => void
     isSubmitting?: boolean;
     isHolding?: boolean;
}

const BookingSummarySidebar: React.FC<BookingSummarySidebarProps> = ({
     flightInstance,
     currentTotal,
     flightFare,
     ancillaryTotal = 0,
     currentStep,
     selectedSeats: _selectedSeats,
     maxPassengers,
     isCurrentStepCompleted,
     moveToNextStep,
     isSubmitting = false,
     isHolding = false
}) => {

     const nextStepButtonText: Record<number, string> = {
          1: 'Continue to Passenger Details',
          2: 'Continue to Seat Selection',
          3: 'Continue to Baggage & Extras',
          4: 'Continue to Review & Pay',
          5: 'Confirm and Pay'
     }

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
               {/* Steps Progress */}
               <div className="flex flex-col gap-4 py-6 border-b border-outline-variant/30">
                    {[
                         { id: 1, label: 'Flight Details', icon: Plane },
                         { id: 2, label: 'Passenger Info', icon: User },
                         { id: 3, label: 'Seat Selection', icon: Armchair },
                         { id: 4, label: 'Baggage & Extras', icon: Luggage },
                         { id: 5, label: 'Review & Pay', icon: CreditCard },
                    ].map((step) => {
                         const Icon = step.icon;
                         const isCompleted = currentStep > step.id;
                         const isActive = currentStep === step.id;
                         const isClickable = isCompleted || isActive; // Allow going back to previous steps!
                         
                         return (
                              <div 
                                   key={step.id} 
                                   onClick={() => isClickable && moveToNextStep(step.id)}
                                   className={`flex items-center justify-between p-3 rounded-lg transition-colors ${isActive ? 'bg-primary/5 border border-primary/20' : ''} ${isClickable ? 'cursor-pointer hover:bg-outline-variant/10' : 'opacity-50 cursor-not-allowed'}`}
                              >
                                   <div className={`flex items-center gap-4 ${isActive ? 'text-primary' : 'text-outline-variant'}`}>
                                        <Icon className="w-5 h-5" />
                                        <Typography type="body" className={`text-sm font-semibold ${isActive ? 'text-primary' : (isCompleted ? 'text-on-surface' : 'text-outline-variant')}`}>
                                             {step.label}
                                        </Typography>
                                   </div>
                                   {isCompleted && (
                                        <CheckCircle2 className="w-4 h-4 text-primary" />
                                   )}
                              </div>
                         );
                    })}
               </div>

               {/* Price Breakdown */}
               {Boolean(flightFare && ancillaryTotal > 0) && (
                    <div className="flex flex-col gap-1.5 py-3 border-b border-outline-variant/30 text-xs">
                         <div className="flex justify-between text-outline">
                              <span>Flight Fare ({maxPassengers} {maxPassengers === 1 ? 'ticket' : 'tickets'})</span>
                              <span>₹ {flightFare?.toLocaleString('en-IN')}</span>
                         </div>
                         <div className="flex justify-between text-primary font-semibold">
                              <span>Baggage & Extras</span>
                              <span>+₹ {ancillaryTotal.toLocaleString('en-IN')}</span>
                         </div>
                    </div>
               )}

               <div className='flex flex-row justify-between items-end my-4'>
                    <Typography type='body-sm' className='text-tertiary'>Total Amount</Typography>
                    <Typography type='h2' className='text-primary'>{currentTotal ? `₹ ${currentTotal.toLocaleString('en-IN')}` : '-'}</Typography>
               </div>
               <Button 
                    onClick={() => moveToNextStep(currentStep + 1)} 
                    variant='primary' 
                    isDisabled={!isCurrentStepCompleted || isSubmitting || isHolding} 
                    className='rounded-md bg-primary w-full text-on-primary font-bold cursor-pointer' 
                    size='lg'
               >
                    {isSubmitting ? 'Processing Booking...' : isHolding ? 'Securing Seats...' : nextStepButtonText[currentStep]}
               </Button>

          </div>
     )
}

export default BookingSummarySidebar
