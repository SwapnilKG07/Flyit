import React, { useState } from 'react'
import RightPanelTemplate from '../../components/layout/RightPanelTemplate';
import { Button } from '@heroui/react';
import { Plus } from '@gravity-ui/icons';
import { createColumnHelper } from "@tanstack/react-table";
import { DataTable, type AppTableFeatures, type AppColumnDef } from '../../components/ui/DataTable';
import { type AircraftRequest, type AircraftResponse } from '../../types';
import { Chip } from "@heroui/react"; // For beautiful status badges
import { useListAircrafts } from '../../features/aircrafts/api/aircraftsManagement';
import AircraftDrawer from '../../features/aircrafts/components/AircraftDrawer';



// 1. Initialize the Column Helper for this specific data type
const columnHelper = createColumnHelper<AppTableFeatures, AircraftResponse>();

// 2. Define the columns array
const columns: AppColumnDef<AircraftResponse>[] = [
     // A simple text column
     columnHelper.accessor("code", {
          header: "Aircraft Code"
     }),

     columnHelper.accessor("model", {
          header: "Model"
     }),

     columnHelper.accessor("totalSeats", {
          header: "Capacity"
     }),

     // A custom rendered column for the Status Badge!
     columnHelper.accessor("status", {
          header: "Status",
          cell: (info) => {
               const status = info.getValue();
               // Dynamic coloring based on the enum!
               const color = status === 'ACTIVE' ? 'success' :
                    status === 'MAINTENANCE' ? 'warning' : 'danger';

               return (
                    <Chip color={color} size="sm" variant='soft'>
                         {status}
                    </Chip>
               );
          },
     }),
];


const Aircrafts: React.FC = () => {
     const { aircrafts, loading, error } = useListAircrafts();
     const [isOpenFormDrawer, setIsOpenFormDrawer] = useState(false);
     const [selectedAircraft, setSelectedAircraft] = useState<AircraftRequest | null>(null);
     const [selectedAircraftId, setSelectedAircraftId] = useState<number | null>(null);

     const handleOnCreateClick = () => {
          setSelectedAircraft(null);
          setSelectedAircraftId(null);
          setIsOpenFormDrawer(true);
     }
     const handleClose = (needRefresh: boolean) => {
          setIsOpenFormDrawer(false);
          setSelectedAircraft(null);
          setSelectedAircraftId(null);
     }
     return (
          <RightPanelTemplate heading='Aircrafts' subheading='View and manage all registered aircraft in the network.'
               actions={<Button className='bg-primary text-on-primary rounded-md' onClick={handleOnCreateClick}><Plus /> Add Aircraft</Button>}
          >
               <DataTable
                    columns={columns}
                    data={aircrafts ?? []}
               // You can add extra props here later like onSearch={...}
               />
               <AircraftDrawer isOpen={isOpenFormDrawer} aircraftData={selectedAircraft} aircraftId={selectedAircraftId} onClose={handleClose} />
          </RightPanelTemplate>
     )
}

export default Aircrafts;