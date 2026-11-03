import FlyitLogo from '../../../components/ui/FlyitLogo';
import React from 'react'
import type { FlightInstanceResponse } from '../../../types'
import { Button, Card, Typography } from '@heroui/react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getFlightPricing } from '../../../utils/pricingUtils'

interface FlightsDisplayCardProps {
    data: FlightInstanceResponse;
    hideBookingAction?: boolean;
}

const FlightsDisplayCard: React.FC<FlightsDisplayCardProps> = ({ data, hideBookingAction }) => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const passengers = searchParams.get('passengers') || '1';

    return (
        <Card className='flex flex-col bg-surface md:flex-row w-full gap-2 mb-4 p-4 rounded-md shadow-sm border border-outline-variant/30'>
            <div className='w-full flex-1'>
                <div className="flex flex-row items-center gap-4">
                    {/* Left Side: Avatar */}
                    <FlyitLogo size="md" variant="emblem" />

                    {/* Right Side: Details Stack */}
                    <div className="flex flex-col">
                        {/* Airline Name - High Emphasis */}
                        <Typography type="body" className="text-primary font-bold text-base leading-tight">
                            {data.airlineName}
                        </Typography>

                        {/* Aircraft Info - Low Emphasis, Smaller Size */}
                        <div className="flex flex-row items-center gap-1.5 mt-0.5">
                            <Typography type="body" className="text-on-surface-variant text-sm font-medium">
                                {data.aircraftCode}
                            </Typography>

                            <div className="w-1 h-1 rounded-full bg-outline"></div>
                            <Typography type="body" className="text-on-surface-variant text-sm font-medium">
                                {data.aircraftModal}
                            </Typography>
                        </div>
                    </div>
                </div>
                {/* FLIGHT TIMELINE SECTION */}
                <div className='flex flex-row items-center justify-between mx-1 sm:mx-4 mt-4 sm:mt-6 mb-3 sm:mb-4'>

                    {/* Departure Block */}
                    <div className='flex flex-col items-center min-w-[50px] sm:min-w-[60px]'>
                        <Typography type="body" className="text-2xl sm:text-3xl font-bold text-foreground leading-none mb-1">
                            {(() => {
                                if (!data.departureDateTime) return '';
                                const d = new Date(data.departureDateTime);
                                return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
                            })()}
                        </Typography>
                        <Typography type="body" className="text-on-surface-variant text-sm font-medium">
                            {data.departureAirport.iataCode}
                        </Typography>
                    </div>

                    {/* Timeline Graphic Block */}
                    <div className='flex flex-col items-center flex-1 px-2 sm:px-4'>
                        {/* Duration */}
                        <Typography type="body" className="text-on-surface-variant text-xs sm:text-sm font-medium mb-1">
                            {(() => {
                                // Use backend value if it's not null/empty
                                if (data.formatedDuration) return data.formatedDuration;

                                // Otherwise, dynamically calculate it!
                                if (!data.departureDateTime || !data.arrivalDateTime) return '';
                                const diffMs = new Date(data.arrivalDateTime).getTime() - new Date(data.departureDateTime).getTime();

                                if (diffMs <= 0) return ''; // Hides duration if arrival is before departure (data entry error)

                                const hours = Math.floor(diffMs / (1000 * 60 * 60));
                                const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

                                return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
                            })()}
                        </Typography>

                        {/* The Line */}
                        <div className="flex flex-row items-center w-full">
                            <div className="w-1.5 h-1.5 rounded-full border-[1.5px] border-outline-variant"></div>
                            <div className="flex-1 h-px bg-outline-variant opacity-50"></div>
                            <div className="text-outline-variant px-1 sm:px-2 text-xs sm:text-sm">✈</div>
                            <div className="flex-1 h-px bg-outline-variant opacity-50"></div>
                            <div className="w-1.5 h-1.5 rounded-full border-[1.5px] border-outline-variant"></div>
                        </div>

                        {/* Stops Badge */}
                        <div className="mt-1.5 px-2 py-0.5 rounded-full bg-secondary/10">
                            <Typography type="body" className="text-secondary text-xs font-semibold">
                                Non-stop
                            </Typography>
                        </div>
                    </div>

                    {/* Arrival Block */}
                    <div className='flex flex-col items-center min-w-[50px] sm:min-w-[60px]'>
                        <div className="flex flex-row items-start">
                            <Typography type="body" className="text-2xl sm:text-3xl font-bold text-foreground leading-none mb-1">
                                {(() => {
                                    if (!data.arrivalDateTime) return '';
                                    const d = new Date(data.arrivalDateTime);
                                    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
                                })()}
                            </Typography>
                        </div>
                        <Typography type="body" className="text-on-surface-variant text-sm font-medium">
                            {data.arrivalAirport.iataCode}
                        </Typography>
                    </div>
                </div>
            </div>
            {/* Right Side Pricing Block */}
            {!hideBookingAction && (() => {
                const pricing = getFlightPricing(data);
                const isPastFlight = Boolean(data.departureDateTime && new Date(data.departureDateTime).getTime() <= Date.now());
                const isAircraftAssigned = Boolean(data.aircraftId && data.totalSeats > 0);
                const isSoldOut = isAircraftAssigned && (data.availableSeats !== undefined && data.availableSeats <= 0);
                const isBookable = !isPastFlight && isAircraftAssigned && !isSoldOut;

                return (
                    <>
                        <div className="hidden md:block w-px self-stretch bg-outline-variant opacity-30 mx-2"></div>
                        <div className='w-full md:w-[220px] md:min-w-[200px] flex flex-row md:flex-col justify-between md:justify-center items-center gap-2 border-t md:border-t-0 border-outline-variant/30 pt-3 md:pt-0 mt-2 md:mt-0'>
                            <div className="flex flex-col items-start md:items-center">
                                <Typography type="body" className="text-on-surface-variant text-[11px] sm:text-xs font-semibold">
                                    One way per person
                                </Typography>

                                <div className="flex items-baseline gap-2">
                                    <Typography type="h2" className="text-primary font-bold text-2xl sm:text-3xl mb-0.5 md:mb-1">
                                        ₹{pricing.economyPrice?.toLocaleString('en-IN') || 0}
                                    </Typography>
                                </div>

                                {!isPastFlight && isBookable && data.availableSeats !== undefined && data.availableSeats > 0 && data.availableSeats <= 8 && (
                                    <span className="text-[11px] text-danger font-semibold">
                                        Only {data.availableSeats} seat{data.availableSeats === 1 ? '' : 's'} left!
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-col items-end md:items-center gap-1">
                                {isPastFlight && (
                                    <Button 
                                        isDisabled 
                                        className="text-xs sm:text-sm font-bold w-28 sm:w-36 md:w-full md:max-w-[180px] bg-surface-variant text-outline/60 border border-outline-variant/30 rounded-md h-10 sm:h-11 cursor-not-allowed"
                                    >
                                        Departed
                                    </Button>
                                )}

                                {!isPastFlight && isBookable && (
                                    <Button 
                                        onPress={() => navigate(`/book/${data.id}?passengers=${passengers}`)} 
                                        className="text-sm sm:text-base font-bold w-28 sm:w-36 md:w-full md:max-w-[180px] bg-primary text-on-primary rounded-md h-10 sm:h-11 cursor-pointer hover:bg-primary/90 transition-colors shadow-xs"
                                    >
                                        Book Now
                                    </Button>
                                )}

                                {!isPastFlight && isSoldOut && (
                                    <Button 
                                        isDisabled 
                                        className="text-xs sm:text-sm font-bold w-28 sm:w-36 md:w-full md:max-w-[180px] bg-danger/10 text-danger border border-danger/30 rounded-md h-10 sm:h-11 cursor-not-allowed"
                                    >
                                        Sold Out
                                    </Button>
                                )}

                                {!isPastFlight && !isAircraftAssigned && (
                                    <Button 
                                        isDisabled 
                                        className="text-xs sm:text-sm font-bold w-28 sm:w-36 md:w-full md:max-w-[180px] bg-surface-variant text-outline rounded-md h-10 sm:h-11 cursor-not-allowed"
                                    >
                                        Aircraft Pending
                                    </Button>
                                )}

                                <div className="hidden sm:flex items-center justify-center gap-1.5 text-on-surface-variant">
                                    <span className="text-xs opacity-70">💼</span>
                                    <Typography type="body" className="text-xs font-semibold">
                                        Cabin Bag Included
                                    </Typography>
                                </div>
                            </div>
                        </div>
                    </>
                );
            })()}
        </Card>
    )
}

export default FlightsDisplayCard
