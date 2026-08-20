import React, { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AppNavbar from '../components/layout/AppNavbar';
import type { SearchFlightsParams } from '../types';
import { useSearchFlights } from '../features/flights/hooks';
import DisplayCurrentSearchConfig from '../features/flights/components/DisplayCurrentSearchConfig';
import FlightsDisplayCard from '../features/flights/components/FlightsDisplayCard';
import { Card, Checkbox, Typography } from '@heroui/react';

const SearchFlights: React.FC = () => {
  const [params] = useSearchParams();
  const departureAirportId = Number.parseInt(params.get("origin") ?? "1")
  const arrivalAirportId = Number.parseInt(params.get("destination") ?? "2");
  const date = params.get("date") ?? new Date().toISOString().split('T')[0];
  const [searchFlightFilters] = useState<SearchFlightsParams>({
    date,
    arrivalAirportId,
    departureAirportId
  })

  const { flightsSearchResponse, error, loading } = useSearchFlights(searchFlightFilters);

  return (
    <div>
      <AppNavbar />
      <DisplayCurrentSearchConfig data={searchFlightFilters} />
      <div className=" w-full px-margin-mobile md:px-margin-desktop pt-10 ">
        {loading && <div>Loading flights..</div>}
        {error && <div>Error.</div>}
        <div className='flex flex-col lg:flex-row items-start gap-6'>
          {/* Left Sidebar - Filters */}
          <div className="w-full lg:w-[280px] flex-shrink-0">
            <Card className="w-full bg-surface rounded-md p-2 shadow-sm border border-outline-variant/30">
              <div className="px-4 py-3">
                <Typography type="h3" className="font-bold text-tertiary mb-4">Airlines</Typography>
                
                <div className="flex flex-col gap-3">
                  {Array.from(new Set(flightsSearchResponse.map(f => f.airlineName))).map(airline => (
                    <Checkbox key={airline} defaultSelected >
                      <span className="text-sm font-medium text-tertiary ml-1">{airline}</span>
                    </Checkbox>
                  ))}
                  {flightsSearchResponse.length === 0 && (
                    <Typography type="body" className="text-sm text-outline">No airlines found.</Typography>
                  )}
                </div>
              </div>
            </Card>
          </div>
          
          {/* Main Content - Flight Cards */}
          <div className="flex-1 w-full flex flex-col gap-4">
            {flightsSearchResponse.map((item) => {
              return <FlightsDisplayCard key={item.id} data={item} />
            })}
          </div>
        </div>
      </div>


    </div>
  )
}

export default SearchFlights;
