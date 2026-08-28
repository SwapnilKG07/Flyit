import React, { useMemo } from 'react'
import { useGetSeatMap } from '../hooks/useBookingOperations'
import type { FlightSeatResponse } from '../../../types';
import { Typography } from '@heroui/react';

interface SeatSelectionProps {
     seats: FlightSeatResponse[];
     selectedCabin: "ECONOMY" | "BUSINESS" | "FIRST" | null;
     selectedSeats: FlightSeatResponse[];
     onSelectSeat: (seat: FlightSeatResponse) => void;
}

const SeatSelection: React.FC<SeatSelectionProps> = ({ seats, selectedCabin, selectedSeats, onSelectSeat }) => {

     // 1. Group seats by Row Number
     const rows = useMemo(() => {
          const grouped: Record<number, FlightSeatResponse[]> = {};

          seats.forEach(seat => {
               // Extract the number from "12A" -> 12
               const rowNumber = parseInt(seat.seatCode.replace(/[^0-9]/g, ''), 10);
               if (!grouped[rowNumber]) {
                    grouped[rowNumber] = [];
               }
               grouped[rowNumber].push(seat);
          });
          // Return as an array sorted by row number
          return Object.entries(grouped)
               .sort(([a], [b]) => Number(a) - Number(b))
               .map(([rowNum, rowSeats]) => ({
                    rowNumber: Number(rowNum),
                    // Sort seats A, B, C...
                    seats: rowSeats.sort((a, b) => a.seatCode.localeCompare(b.seatCode))
               }));
     }, [seats]);

     return (
          <div className="flex flex-col gap-6 mt-12 w-full max-w-2xl">
               <Typography type="h1" className="text-3xl font-bold">Step 2: Choose your seat</Typography>
               <Typography type="body" className="text-outline">Select an available seat from the map below.</Typography>

               {/* Airplane Fuselage Wrapper */}
               <div className="bg-surface border-4 border-outline-variant/30 rounded-t-[100px] rounded-b-[40px] p-8 pb-16 mx-auto mt-8 w-full max-w-sm shadow-sm flex flex-col items-center">

                    {/* Cockpit Indicator */}
                    <div className="w-16 h-8 border-b-2 border-outline-variant/30 mb-8 rounded-b-full opacity-50"></div>
                    {rows.length === 0 && <div className="text-outline my-12">Loading seat map...</div>}
                    {rows.map((row) => (
                         <div key={row.rowNumber} className="flex flex-row items-center justify-center gap-2 mb-4 w-full">

                              {/* Render left seats, the aisle, then right seats */}
                              {row.seats.map((seat, index) => {
                                   // If this is the middle of a 4-seat row (e.g., between B and C), inject an aisle gap
                                   const isAisle = index === Math.floor(row.seats.length / 2);
                                   // Check if the seat belongs to the currently selected cabin
                                   // Note: Database cabinClass might be "Economy Class" while selectedCabin is "ECONOMY"
                                   const matchesCabin = selectedCabin ? seat.cabinClass.toUpperCase().includes(selectedCabin) : false;
                                   
                                   const isAvailable = seat.isAvailable && matchesCabin;
                                   const isSelected = selectedSeats.some(s => s.id === seat.id);
                                   return (
                                        <React.Fragment key={seat.id}>
                                             {isAisle && (
                                                  <div className="w-6 flex items-center justify-center">
                                                       <span className="text-xs text-outline-variant font-bold">{row.rowNumber}</span>
                                                  </div>
                                             )}
                                             <button
                                                  disabled={!isAvailable && !isSelected} // allow unselecting even if cabin changed
                                                  onClick={() => onSelectSeat(seat)}
                                                  title={!matchesCabin ? "This seat belongs to a different cabin class" : ""}
                                                  className={`w-10 h-10 rounded-t-lg rounded-b-sm border-2 font-bold text-xs flex items-center justify-center transition-colors ${isSelected
                                                       ? 'bg-primary border-primary text-on-primary shadow-md'
                                                       : isAvailable
                                                            ? 'bg-surface border-outline text-foreground hover:border-primary cursor-pointer'
                                                            : 'bg-surface-variant border-outline-variant/30 text-outline/30 cursor-not-allowed opacity-50'
                                                       }`}
                                             >
                                                  {seat.seatCode.replace(/[0-9]/g, '') /* Show just the letter A, B, C */}
                                             </button>
                                        </React.Fragment>
                                   );
                              })}
                         </div>
                    ))}
               </div>
          </div>
     )
}

export default SeatSelection