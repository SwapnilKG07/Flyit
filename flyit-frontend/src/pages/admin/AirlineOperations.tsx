import React, { useState } from 'react'
import RightPanelTemplate from '../../components/layout/RightPanelTemplate';
import { Button, Chip } from '@heroui/react';

import { Plus, Pencil } from '@gravity-ui/icons';
import { useListFlightRoutes } from '../../features/operations/hooks/flightOperations';
import { DataTable } from '../../components/ui/DataTable';
import type { FlightRequest, FlightResponse } from '../../types';
import type { AppColumnDef } from '../../components/ui/DataTable';
import FligtsDrawer from '../../features/operations/components/FligtsDrawer';
import { ROUTES } from '../../routing/constants';
import { Link } from 'react-router-dom';

const AirlineOperations: React.FC = () => {
     const { flightsRoutes, loading, refetch } = useListFlightRoutes();


     const handleOnCreateClick = () => {
          setSelectedFlight(null);
          setSelectedFlighttId(null);
          setIsOpenFormDrawer(true);
     }

     const handleClose = (_needRefresh: boolean) => {
          setIsOpenFormDrawer(false);
          setSelectedFlight(null);
          setSelectedFlighttId(null);
          if (_needRefresh) {
               refetch();
          }
     }

     // Define the columns using TanStack Table format
     const columns: AppColumnDef<FlightResponse>[] = [
          {
               accessorKey: 'flightNumber',
               header: 'FLIGHT NUMBER',
               cell: ({ row }) => (
                    <div className="flex items-center gap-3 text-foreground">
                         <div className="flex items-center justify-center w-8 h-8 rounded bg-surface-variant text-tertiary text-xs font-semibold">
                              {row.original.flightNumber.substring(0, 2)}
                         </div>
                         <Link className="font-semibold text-sm text-foreground hover:opacity-80 hover:underline" to={ROUTES.FLIGHT_DETAILS.replace(':id', row.original.id.toString())}>
                              {row.original.flightNumber}
                         </Link>
                    </div>
               )
          },
          {
               id: 'route',
               header: 'ROUTE',
               cell: ({ row }) => (
                    <span className="font-medium">
                         {row.original.departureAirport?.iataCode} ➔ {row.original.arrivalAirport?.iataCode}
                    </span>
               )
          },
          {
               accessorKey: 'economyPrice',
               header: 'BASE PRICE',
               cell: ({ row }) => `₹${row.original.economyPrice?.toLocaleString('en-IN') || row.original.economyPrice}`
          },
          {
               id: 'status',
               header: 'STATUS',
               cell: ({ row }) => {
                    const isActive = row.original.isOperational;
                    return (
                         <Chip color={isActive ? "success" : "default"} size="sm" variant='soft'>
                              {isActive ? "ACTIVE" : "DISABLED"}
                         </Chip>
                    );
               }
          },
          {
               id: 'actions',
               header: 'ACTIONS',
               cell: ({ row }) => (
                    <Button
                         isIconOnly
                         variant='ghost'
                         aria-label="Edit flight"
                         onClick={() => handleEditClick(row.original)}
                    >
                         <Pencil className="w-4 h-4 text-gray-500" />
                    </Button>
               )
          }
     ];

     const [isOpenFormDrawer, setIsOpenFormDrawer] = useState(false);
     const [selectedFlight, setSelectedFlight] = useState<FlightRequest | null>(null);
     const [selectedFlightId, setSelectedFlighttId] = useState<number | null>(null);


     const handleEditClick = (selectedFlight: FlightResponse) => {
          const flight = selectedFlight as any;
          setSelectedFlight({
               flightNumber: flight.flightNumber ?? "",
               airlineId: flight.airline?.id ?? flight.airlineId,
               departureAirportId: flight.departureAirport?.id ?? flight.departureAirport?.Id ?? flight.departureAirportId ?? 0,
               arrivalAirportId: flight.arrivalAirport?.id ?? flight.arrivalAirport?.Id ?? flight.arrivalAirportId ?? 0,
               economyPrice: flight.economyPrice ?? 0,
               businessPrice: flight.businessPrice ?? 0,
               firstClassPrice: flight.firstClassPrice ?? 0,
               isOperational: flight.isOperational ?? true
          });
          setSelectedFlighttId(flight.id ?? flight.flightId ?? null);
          setIsOpenFormDrawer(true);
     };

     return (
          <RightPanelTemplate heading='Flight Operations' subheading='Manage flight routes, schedules, and pricing across the network.'
               actions={<Button className='bg-primary text-on-primary rounded-md' onClick={handleOnCreateClick} > <Plus /> Add New Flight</Button>}
          >
               <DataTable
                    columns={columns}
                    data={flightsRoutes?.content ?? []}
                    isLoading={loading}
                    emptyContent="No flights found. Create your first flight route!"
               />
               {isOpenFormDrawer && <FligtsDrawer
                    flightData={selectedFlight}
                    flightId={selectedFlightId}
                    onClose={handleClose}
                    isOpen={isOpenFormDrawer}
               />}
          </RightPanelTemplate>
     )
}

export default AirlineOperations;
