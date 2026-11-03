import React, { useMemo, useState } from 'react';
import type { FlightSeatResponse } from '../../../types';
import { Check, ShieldAlert, Sparkles, Armchair } from 'lucide-react';

interface SeatSelectionProps {
     isLoading: boolean;
     seats: FlightSeatResponse[];
     selectedCabin: "ECONOMY" | "BUSINESS" | "FIRST" | null;
     selectedSeats: FlightSeatResponse[];
     onSelectSeat: (seat: FlightSeatResponse) => void;
}

const SeatSelection: React.FC<SeatSelectionProps> = ({
     isLoading,
     seats,
     selectedCabin,
     selectedSeats,
     onSelectSeat
}) => {
     const [hoveredSeat, setHoveredSeat] = useState<FlightSeatResponse | null>(null);

     // 1. Group seats by Row Number
     const rows = useMemo(() => {
          const grouped: Record<number, FlightSeatResponse[]> = {};

          seats.forEach(seat => {
               const rowNumber = parseInt(seat.seatCode.replace(/[^0-9]/g, ''), 10);
               if (!grouped[rowNumber]) {
                    grouped[rowNumber] = [];
               }
               grouped[rowNumber].push(seat);
          });

          return Object.entries(grouped)
               .sort(([a], [b]) => Number(a) - Number(b))
               .map(([rowNum, rowSeats]) => ({
                    rowNumber: Number(rowNum),
                    seats: rowSeats.sort((a, b) => a.seatCode.localeCompare(b.seatCode))
               }));
     }, [seats]);

     // Determine seat position (Window, Aisle, Middle)
     const getSeatPosition = (seatCode: string, totalSeatsInRow: number) => {
          const letter = seatCode.replace(/[0-9]/g, '').toUpperCase();
          if (letter === 'A' || (totalSeatsInRow >= 6 ? letter === 'F' : letter === 'D')) return 'Window';
          if (letter === 'C' || letter === 'D' || (totalSeatsInRow === 4 && (letter === 'B' || letter === 'C'))) return 'Aisle';
          return 'Middle';
     };

     // Identify exit rows (e.g. rows around row 11-13 or middle 10% of fuselage)
     const minRow = rows.length > 0 ? rows[0].rowNumber : 1;
     const maxRow = rows.length > 0 ? rows[rows.length - 1].rowNumber : 30;
     const exitRow1 = Math.round(minRow + (maxRow - minRow) * 0.45);
     const exitRow2 = exitRow1 + 1;

     return (
          <div className="flex flex-col gap-5 mt-1 sm:mt-2 w-full max-w-4xl">
               <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-foreground">Step 3: Choose your seat</h1>
                    <p className="text-sm text-outline mt-1">Select your preferred seat on the interactive aircraft map.</p>
               </div>

               {/* 1. Interactive Visual Seat Legend */}
               <div className="bg-surface border border-outline-variant/30 rounded-2xl p-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
                         <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded-md bg-primary text-on-primary flex items-center justify-center font-bold text-[10px] shadow-xs">
                                   <Check className="w-3.5 h-3.5" />
                              </div>
                              <span className="text-foreground">Selected</span>
                         </div>

                         <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded-md bg-surface border-2 border-outline-variant hover:border-primary transition-colors" />
                              <span className="text-foreground">Available ({selectedCabin || 'Selected Cabin'})</span>
                         </div>

                         <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded-md bg-surface-variant/80 border border-outline-variant/30 opacity-60" />
                              <span className="text-outline">Occupied / Booked</span>
                         </div>

                         <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded-md bg-surface border border-dashed border-outline-variant/40 opacity-40" />
                              <span className="text-outline">Other Cabin Class</span>
                         </div>
                    </div>
               </div>

               {/* 2. Seat Intelligence / Selection Status Banner */}
               <div className="bg-primary/5 border border-primary/20 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                         <Sparkles className="w-4 h-4 text-primary shrink-0" />
                         <div>
                              <span className="font-bold text-foreground">
                                   {selectedSeats.length > 0 
                                        ? `Selected: ${selectedSeats.map(s => s.seatCode).join(', ')}`
                                        : 'No seats selected yet'}
                              </span>
                              {hoveredSeat && (
                                   <span className="text-outline ml-2">
                                        • Inspecting Seat {hoveredSeat.seatCode} ({getSeatPosition(hoveredSeat.seatCode, 6)})
                                   </span>
                              )}
                         </div>
                    </div>
                    {selectedSeats.length > 0 && (
                         <span className="font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                              {selectedSeats.length} seat(s) reserved
                         </span>
                    )}
               </div>

               {/* 3. The Interactive Aircraft Fuselage Structure */}
               <div className="relative w-full max-w-lg mx-auto py-4 sm:py-6 overflow-hidden sm:overflow-visible">
                    
                    {/* Visual Aerodynamic Swept Wings (Left & Right) */}
                    <div className="absolute top-[38%] -left-12 sm:-left-20 w-16 sm:w-24 h-48 sm:h-64 pointer-events-none opacity-40 dark:opacity-20 z-0">
                         <svg viewBox="0 0 100 240" fill="none" className="w-full h-full">
                              <path d="M100 0 L0 120 L20 200 L100 240 Z" fill="currentColor" className="text-primary/30" />
                              <path d="M90 30 L10 130 L30 190 L90 220 Z" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" className="text-primary/40" />
                         </svg>
                         <span className="text-[10px] font-bold tracking-widest text-primary rotate-90 block absolute top-24 left-2 uppercase">
                              Left Wing
                         </span>
                    </div>

                    <div className="absolute top-[38%] -right-12 sm:-right-20 w-16 sm:w-24 h-48 sm:h-64 pointer-events-none opacity-40 dark:opacity-20 z-0">
                         <svg viewBox="0 0 100 240" fill="none" className="w-full h-full scale-x-[-1]">
                              <path d="M100 0 L0 120 L20 200 L100 240 Z" fill="currentColor" className="text-primary/30" />
                              <path d="M90 30 L10 130 L30 190 L90 220 Z" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" className="text-primary/40" />
                         </svg>
                         <span className="text-[10px] font-bold tracking-widest text-primary -rotate-90 block absolute top-24 right-2 uppercase">
                              Right Wing
                         </span>
                    </div>

                    {/* Fuselage Container */}
                    <div className="relative z-10 bg-surface border-4 border-outline-variant/40 rounded-t-[140px] rounded-b-[60px] p-3.5 sm:p-6 pb-10 shadow-lg flex flex-col items-center">
                         
                         {/* Nose Cone & Cockpit Windshield */}
                         <div className="flex flex-col items-center mb-6 w-full">
                              <div className="w-20 h-10 border-t-2 border-x-2 border-outline-variant/40 rounded-t-full mb-3 flex items-center justify-center opacity-70">
                                   <div className="flex items-center gap-1.5 pt-2">
                                        <div className="w-4 h-3 bg-primary/20 dark:bg-primary/40 rounded-tl-sm skew-x-[-12deg]" />
                                        <div className="w-4 h-3 bg-primary/20 dark:bg-primary/40 rounded-tr-sm skew-x-[12deg]" />
                                   </div>
                              </div>
                              <span className="text-[11px] font-bold text-outline uppercase tracking-widest">
                                   Flight Deck
                              </span>
                         </div>

                         {/* Forward Galley & Front Exit Doors */}
                         <div className="w-full flex items-center justify-between px-2 py-2 mb-6 border-y border-outline-variant/30 text-[11px] font-semibold text-outline">
                              <span className="flex items-center gap-1 text-primary">
                                   🚪 Exit 1L
                              </span>
                              <div className="flex items-center gap-3">
                                   <span>☕ Galley</span>
                                   <span>•</span>
                                   <span>🚻 Lavatory</span>
                              </div>
                              <span className="flex items-center gap-1 text-primary">
                                   Exit 1R 🚪
                              </span>
                         </div>

                         {/* Loading State */}
                         {isLoading && (
                              <div className="flex flex-col items-center justify-center py-12 text-outline">
                                   <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mb-3" />
                                   <p className="text-xs font-semibold">Configuring aircraft layout...</p>
                              </div>
                         )}

                         {/* Empty State */}
                         {!isLoading && rows.length === 0 && (
                              <div className="flex flex-col items-center justify-center py-10 px-4 text-center max-w-xs">
                                   <div className="w-12 h-12 rounded-full bg-surface-variant flex items-center justify-center text-outline mb-3">
                                        <Armchair className="w-6 h-6 text-primary" />
                                   </div>
                                   <p className="text-sm font-bold text-foreground mb-1">Seating Map Pending</p>
                                   <p className="text-xs text-outline leading-relaxed">
                                        Aircraft seating for this flight instance is being configured. Seats will be automatically assigned at check-in.
                                   </p>
                              </div>
                         )}

                         {/* Seat Map Rows */}
                         {!isLoading && rows.map((row) => {
                              const isExitRow = row.rowNumber === exitRow1 || row.rowNumber === exitRow2;

                              return (
                                   <React.Fragment key={row.rowNumber}>
                                        {/* Overwing Emergency Exit Separator */}
                                        {row.rowNumber === exitRow1 && (
                                             <div className="w-full flex items-center justify-between px-2 py-1.5 my-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                                  <span className="flex items-center gap-1">
                                                       <ShieldAlert className="w-3.5 h-3.5" /> 🚪 OVERWING EXIT
                                                  </span>
                                                  <span className="hidden sm:inline">Extra Legroom Row</span>
                                                  <span>OVERWING EXIT 🚪</span>
                                             </div>
                                        )}

                                        <div className={`flex flex-row items-center justify-center gap-2 sm:gap-2.5 mb-3 w-full transition-colors ${
                                             isExitRow ? 'bg-amber-500/5 py-1 rounded-md' : ''
                                        }`}>
                                             {/* Left & Right Seats separated by Aisle */}
                                             {row.seats.map((seat, index) => {
                                                  const isAisle = index === Math.floor(row.seats.length / 2);
                                                  const matchesCabin = selectedCabin ? seat.cabinClass.toUpperCase().includes(selectedCabin) : false;
                                                  const isAvailable = seat.isAvailable && matchesCabin;
                                                  const isSelected = selectedSeats.some(s => s.id === seat.id);
                                                  const position = getSeatPosition(seat.seatCode, row.seats.length);

                                                  return (
                                                       <React.Fragment key={seat.id}>
                                                            {/* Center Aisle Indicator */}
                                                            {isAisle && (
                                                                 <div className="w-8 sm:w-10 flex flex-col items-center justify-center">
                                                                      <span className="text-[11px] text-outline font-bold font-mono">
                                                                           {row.rowNumber}
                                                                      </span>
                                                                 </div>
                                                            )}

                                                            {/* Seat Element */}
                                                            <button
                                                                 type="button"
                                                                 disabled={!isAvailable && !isSelected}
                                                                 onClick={() => onSelectSeat(seat)}
                                                                 onMouseEnter={() => setHoveredSeat(seat)}
                                                                 onMouseLeave={() => setHoveredSeat(null)}
                                                                 title={`${seat.seatCode} • ${position} • ${seat.cabinClass} ${!matchesCabin ? '(Different Class)' : ''}`}
                                                                 className={`relative w-8 h-9.5 xs:w-9 xs:h-10 sm:w-10 sm:h-11 rounded-t-xl rounded-b-sm border-2 font-bold text-xs flex flex-col items-center justify-center transition-all ${
                                                                      isSelected
                                                                           ? 'bg-primary border-primary text-on-primary shadow-md scale-105 z-10'
                                                                           : isAvailable
                                                                                ? 'bg-surface border-outline-variant hover:border-primary hover:bg-primary/5 text-foreground cursor-pointer hover:scale-105'
                                                                                : matchesCabin
                                                                                     ? 'bg-surface-variant/80 border-outline-variant/30 text-outline/30 cursor-not-allowed opacity-50'
                                                                                     : 'bg-surface-variant/30 border-dashed border-outline-variant/40 text-outline/25 cursor-not-allowed opacity-35'
                                                                 }`}
                                                            >
                                                                 {/* Headrest Accent Strip */}
                                                                 <div className={`w-5 sm:w-6 h-1 rounded-full mb-1 transition-colors ${
                                                                      isSelected ? 'bg-on-primary/40' : 'bg-outline-variant/40'
                                                                 }`} />

                                                                 <span className="font-mono text-[11px] leading-none">
                                                                      {seat.seatCode.replace(/[0-9]/g, '')}
                                                                 </span>

                                                                 {/* Checkmark Badge for Selected */}
                                                                 {isSelected && (
                                                                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-cyan-400 text-slate-900 flex items-center justify-center text-[9px] font-black">
                                                                           ✓
                                                                      </span>
                                                                 )}
                                                            </button>
                                                       </React.Fragment>
                                                  );
                                             })}
                                        </div>
                                   </React.Fragment>
                              );
                         })}

                         {/* Rear Galley & Aft Exits */}
                         <div className="w-full mt-6 pt-4 border-t border-outline-variant/30 flex items-center justify-between text-[11px] font-semibold text-outline px-2">
                              <span className="text-primary">🚪 Rear 2L</span>
                              <div className="flex items-center gap-3">
                                   <span>🚻 WC</span>
                                   <span>•</span>
                                   <span>☕ Galley</span>
                                   <span>•</span>
                                   <span>🚻 WC</span>
                              </div>
                              <span className="text-primary">Rear 2R 🚪</span>
                         </div>
                    </div>
               </div>
          </div>
     );
};

export default SeatSelection;