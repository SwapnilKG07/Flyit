import React from 'react'
import type { SearchFlightsParams } from '../../../types'
import { ArrowRightArrowLeft, Calendar, Pencil } from '@gravity-ui/icons';
import { Button, Typography } from '@heroui/react';

interface DisplayCurrentSearchConfigProps {
    data: SearchFlightsParams
}

const DisplayCurrentSearchConfig: React.FC<DisplayCurrentSearchConfigProps> = ({ data
}) => {
    return (
        <div className='w-full flex flex-col sm:flex-row items-center justify-between gap-4 px-margin-mobile md:px-margin-desktop py-3 border-b bg-surface sticky top-0 z-50 shadow-sm'>
            {/* Left Side: Route and Date */}
            <div className='flex flex-row items-center flex-wrap gap-x-4 gap-y-2 justify-center sm:justify-start w-full'>
                
                {/* Route */}
                <div className='flex items-center gap-3'>
                    <Typography type="h3" className="text-primary font-bold">
                        BOM
                    </Typography>
                    <ArrowRightArrowLeft className="text-outline w-5 h-5" />
                    <Typography type="h3" className="text-primary font-bold">
                        PNQ
                    </Typography>
                </div>
                
                {/* Separator - Hidden on tiny screens if it wraps */}
                <div className="hidden sm:block h-6 w-px bg-outline-variant opacity-50"></div>
                
                {/* Date */}
                <div className="flex items-center gap-2">
                    <Calendar className="text-outline w-5 h-5" />
                    <Typography type="body" className="text-on-surface-variant font-medium whitespace-nowrap">
                        {(() => {
                            if (!data.date) return ''; // Fallback if date is missing
                            const d = new Date(data.date);
                            const day = d.getDate();
                            const month = d.toLocaleString('en-US', { month: 'long' }); 
                            const weekday = d.toLocaleString('en-US', { weekday: 'long' }); 
                            return `${day} ${month}, ${weekday}`;
                        })()}
                    </Typography>
                </div>
            </div>

            {/* Right Side: Button */}
            <Button
                variant='tertiary'
                className="rounded-md font-medium w-full sm:w-auto"
            >
                <Pencil className="w-4 h-4 mr-2" />
                Modify Search
            </Button>
        </div>
    )
}

export default DisplayCurrentSearchConfig
