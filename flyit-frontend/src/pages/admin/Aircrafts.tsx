import React, { useState } from 'react'
import RightPanelTemplate from '../../components/layout/RightPanelTemplate';
import { Button } from '@heroui/react';
import { Pencil, Plus } from '@gravity-ui/icons';
import { createColumnHelper } from "@tanstack/react-table";
import { DataTable, type AppTableFeatures, type AppColumnDef } from '../../components/ui/DataTable';
import { type AircraftRequest, type AircraftResponse } from '../../types';
import { Chip } from "@heroui/react"; // For beautiful status badges
import { useListAircrafts } from '../../features/aircrafts/api/aircraftsManagement';
import AircraftDrawer from '../../features/aircrafts/components/AircraftDrawer';



// 1. Initialize the Column Helper for this specific data type
const columnHelper = createColumnHelper<AppTableFeatures, AircraftResponse>();

const Aircrafts: React.FC = () => {
     const { aircrafts, loading, refetch } = useListAircrafts();
     const [isOpenFormDrawer, setIsOpenFormDrawer] = useState(false);
     const [selectedAircraft, setSelectedAircraft] = useState<AircraftRequest | null>(null);
     const [selectedAircraftId, setSelectedAircraftId] = useState<number | null>(null);


     const handleOnCreateClick = () => {
          setSelectedAircraft(null);
          setSelectedAircraftId(null);
          setIsOpenFormDrawer(true);
     }
     const handleClose = (_needRefresh: boolean) => {
          setIsOpenFormDrawer(false);
          setSelectedAircraft(null);
          setSelectedAircraftId(null);
          if (_needRefresh) {
               refetch();
          }
     }

     const handleEditClick = (aircraft: AircraftResponse) => {
          const selectedAircraft = aircraft as any;
          setSelectedAircraft({
               code: selectedAircraft.code ?? "",
               model: selectedAircraft.model ?? "",
               manufacturer: selectedAircraft.manufacturer ?? "",
               seatingCapacity: selectedAircraft.seatingCapacity ?? selectedAircraft.totalSeats ?? undefined,
               economySeats: selectedAircraft.economySeats ?? undefined,
               premiumEconomySeats: selectedAircraft.premiumEconomySeats ?? undefined,
               businessSeats: selectedAircraft.businessSeats ?? undefined,
               firstClassSeats: selectedAircraft.firstClassSeats ?? undefined,
               rangeKm: selectedAircraft.rangeKm ?? undefined,
               cruisingSpeedKmh: selectedAircraft.cruisingSpeedKmh ?? undefined,
               maxAltitudeFt: selectedAircraft.maxAltitudeFt ?? undefined,
               yearOfManufacture: selectedAircraft.yearOfManufacture ?? new Date().getFullYear(),
               registrationDate: selectedAircraft.registrationDate ?? selectedAircraft.registrationData ?? "",
               nextMaintenanceDate: selectedAircraft.nextMaintenanceDate ?? "",
               status: selectedAircraft.status ?? "ACTIVE",
               isAvailable: selectedAircraft.isAvailable ?? true,
               currentAirportId: selectedAircraft.currentAirportId ?? undefined,
          });
          setSelectedAircraftId(selectedAircraft.id ?? selectedAircraft.Id ?? selectedAircraft.aircraftId ?? null);
          setIsOpenFormDrawer(true);
     }

     const columns: AppColumnDef<AircraftResponse>[] = [
          columnHelper.accessor("code", {
               header: "Aircraft Code"
          }),

          columnHelper.accessor("model", {
               header: "Model"
          }),

          columnHelper.accessor("totalSeats", {
               header: "Capacity"
          }),

          columnHelper.accessor("status", {
               header: "Status",
               cell: (info) => {
                    const status = info.getValue();
                    const color = status === 'ACTIVE' ? 'success' :
                         status === 'MAINTENANCE' ? 'warning' : 'danger';

                    return (
                         <Chip color={color} size="sm" variant='soft'>
                              {status}
                         </Chip>
                    );
               },
          }),

          {
               id: 'actions',
               header: 'Actions',
               cell: ({ row }) => (
                    <Button
                         isIconOnly
                         variant='ghost'
                         aria-label="Edit aircraft"
                         onClick={() => handleEditClick(row.original)}
                    >
                         <Pencil className="w-4 h-4 text-gray-500" />
                    </Button>
               ),
          },
     ];

     return (
          <RightPanelTemplate heading='Aircrafts' subheading='View and manage all registered aircraft in the network.'
               actions={<Button className='bg-primary text-on-primary rounded-md' onClick={handleOnCreateClick}><Plus /> Add Aircraft</Button>}
          >
               <DataTable
                    columns={columns}
                    data={aircrafts ?? []}
                    isLoading={loading}
                    emptyContent="No aircrafts found. Create your first aircraft!"
               />
               <AircraftDrawer isOpen={isOpenFormDrawer} aircraftData={selectedAircraft} aircraftId={selectedAircraftId} onClose={handleClose} />
          </RightPanelTemplate>
     )
}

export default Aircrafts;
