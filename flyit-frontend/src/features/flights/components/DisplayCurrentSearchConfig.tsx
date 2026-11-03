import React from 'react';
import type { SearchFlightsParams } from '../../../types';
import { ArrowRightArrowLeft, Calendar } from '@gravity-ui/icons';
import { Button, Typography } from '@heroui/react';
import { useListAirports } from '../hooks/useListAirports';
import { Users, SlidersHorizontal } from 'lucide-react';

interface DisplayCurrentSearchConfigProps {
    data: SearchFlightsParams;
    passengers?: number;
    activeFiltersCount?: number;
    onEditFilters?: () => void;
}

const DisplayCurrentSearchConfig: React.FC<DisplayCurrentSearchConfigProps> = ({ 
    data,
    passengers = 1,
    activeFiltersCount = 0,
    onEditFilters
}) => {
    const { airports } = useListAirports();
    const depAirport = airports.find((a: any) => a.id === data.departureAirportId);
    const arrAirport = airports.find((a: any) => a.id === data.arrivalAirportId);

    const depCode = depAirport?.iataCode ?? 'BOM';
    const arrCode = arrAirport?.iataCode ?? 'PNQ';

    return (
        <div className='w-full flex flex-col sm:flex-row items-center justify-between gap-4 px-margin-mobile md:px-margin-desktop py-3 border-b bg-surface sticky top-16 z-30 shadow-sm'>
            {/* Left Side: Route, Date, Passengers */}
            <div className='flex flex-row items-center flex-wrap gap-x-4 gap-y-2 justify-center sm:justify-start w-full sm:w-auto'>
                
                {/* Route */}
                <div className='flex items-center gap-2.5'>
                    <div className="flex flex-col items-center">
                        <Typography type="h3" className="text-primary font-bold tracking-tight">
                            {depCode}
                        </Typography>
                        {depAirport?.city?.name && (
                            <span className="text-[11px] text-outline -mt-1 font-medium">{depAirport.city.name}</span>
                        )}
                    </div>
                    
                    <ArrowRightArrowLeft className="text-outline-variant w-4 h-4 mx-1" />
                    
                    <div className="flex flex-col items-center">
                        <Typography type="h3" className="text-primary font-bold tracking-tight">
                            {arrCode}
                        </Typography>
                        {arrAirport?.city?.name && (
                            <span className="text-[11px] text-outline -mt-1 font-medium">{arrAirport.city.name}</span>
                        )}
                    </div>
                </div>
                
                {/* Separator */}
                <div className="hidden sm:block h-6 w-px bg-outline-variant opacity-50"></div>
                
                {/* Date */}
                <div className="flex items-center gap-2">
                    <Calendar className="text-outline w-4 h-4" />
                    <Typography type="body" className="text-on-surface-variant text-sm font-medium whitespace-nowrap">
                        {(() => {
                            if (!data.date) return ''; // Fallback if date is missing
                            const d = new Date(data.date);
                            const day = d.getDate();
                            const month = d.toLocaleString('en-US', { month: 'short' }); 
                            const weekday = d.toLocaleString('en-US', { weekday: 'short' }); 
                            return `${weekday}, ${day} ${month}`;
                        })()}
                    </Typography>
                </div>

                {/* Separator */}
                <div className="hidden sm:block h-6 w-px bg-outline-variant opacity-50"></div>

                {/* Passengers */}
                <div className="flex items-center gap-1.5 text-on-surface-variant font-medium text-sm whitespace-nowrap">
                    <Users className="w-4 h-4 text-outline" />
                    <span>{passengers} {passengers === 1 ? 'Passenger' : 'Passengers'}</span>
                </div>
            </div>

            {/* Right Side: Edit Filters Button */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <Button
                    variant='secondary'
                    className="rounded-md font-medium w-full sm:w-auto bg-surface-variant hover:bg-outline-variant/30 text-foreground flex items-center justify-center gap-2 px-4 h-10 border border-outline-variant/30 shadow-xs cursor-pointer"
                    onPress={onEditFilters}
                >
                    <SlidersHorizontal className="w-4 h-4 text-primary" />
                    <span>Edit Filters</span>
                    {activeFiltersCount > 0 && (
                        <span className="bg-primary text-on-primary text-xs px-1.5 py-0.5 rounded-full font-bold">
                            {activeFiltersCount}
                        </span>
                    )}
                </Button>
            </div>
        </div>
    );
};

export default DisplayCurrentSearchConfig;
