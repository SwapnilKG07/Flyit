import React, { useState, useEffect } from 'react';
import { Button, Drawer, Checkbox, Radio, RadioGroup } from '@heroui/react';
import { useListAirports } from '../hooks/useListAirports';
import { SearchableAirportDropdown } from '../../../components/ui/SearchableAirportDropdown';
import { CustomDatePicker } from '../../../components/ui/CustomDatePicker';
import { parseDate, type DateValue } from '@internationalized/date';
import { ArrowRightLeft, SlidersHorizontal, Users, CalendarDays, Plane } from 'lucide-react';
import toast from 'react-hot-toast';

export interface FilterState {
     departureAirportId: number;
     arrivalAirportId: number;
     date: string;
     passengers: number;
     selectedAirlines: string[];
     sortBy: 'price-asc' | 'departure-asc' | 'duration-asc' | 'none';
}

interface EditFiltersDrawerProps {
     isOpen: boolean;
     onClose: () => void;
     initialFilters: FilterState;
     availableAirlines: string[];
     onApply: (filters: FilterState) => void;
     onReset: () => void;
}

export const EditFiltersDrawer: React.FC<EditFiltersDrawerProps> = ({
     isOpen,
     onClose,
     initialFilters,
     availableAirlines,
     onApply,
     onReset
}) => {
     const { airports } = useListAirports();

     // Form state
     const [originId, setOriginId] = useState<number>(initialFilters.departureAirportId);
     const [destinationId, setDestinationId] = useState<number>(initialFilters.arrivalAirportId);
     const [dateStr, setDateStr] = useState<string>(initialFilters.date);
     const [dateValue, setDateValue] = useState<DateValue | null>(() => {
          try {
               return initialFilters.date ? parseDate(initialFilters.date) : null;
          } catch {
               return null;
          }
     });
     const [passengers, setPassengers] = useState<number>(initialFilters.passengers);
     const [selectedAirlines, setSelectedAirlines] = useState<string[]>(initialFilters.selectedAirlines);
     const [sortBy, setSortBy] = useState<FilterState['sortBy']>(initialFilters.sortBy);

     // Sync state when drawer opens or initialFilters change
     useEffect(() => {
          if (isOpen) {
               setOriginId(initialFilters.departureAirportId);
               setDestinationId(initialFilters.arrivalAirportId);
               setDateStr(initialFilters.date);
               try {
                    setDateValue(initialFilters.date ? parseDate(initialFilters.date) : null);
               } catch {
                    setDateValue(null);
               }
               setPassengers(initialFilters.passengers);
               setSelectedAirlines(initialFilters.selectedAirlines);
               setSortBy(initialFilters.sortBy);
          }
     }, [isOpen, initialFilters]);

     const availableOriginAirports = airports.filter((a: any) => a.id !== destinationId);
     const availableDestinationAirports = airports.filter((a: any) => a.id !== originId);

     const handleSwapAirports = () => {
          const temp = originId;
          setOriginId(destinationId);
          setDestinationId(temp);
     };

     const toggleAirline = (airline: string) => {
          if (selectedAirlines.includes(airline)) {
               setSelectedAirlines(selectedAirlines.filter(a => a !== airline));
          } else {
               setSelectedAirlines([...selectedAirlines, airline]);
          }
     };

     const handleSelectAllAirlines = () => {
          setSelectedAirlines([...availableAirlines]);
     };

     const handleClearAllAirlines = () => {
          setSelectedAirlines([]);
     };

     const handleApplyFilters = () => {
          if (!originId || !destinationId) {
               toast.error('Please select both origin and destination.');
               return;
          }
          if (originId === destinationId) {
               toast.error('Origin and destination cannot be the same airport.');
               return;
          }
          if (!dateStr) {
               toast.error('Please select a travel date.');
               return;
          }

          onApply({
               departureAirportId: originId,
               arrivalAirportId: destinationId,
               date: dateStr,
               passengers,
               selectedAirlines,
               sortBy
          });
          onClose();
     };

     const handleResetClick = () => {
          onReset();
          onClose();
     };

     return (
          <Drawer
               isOpen={isOpen}
               onOpenChange={(open) => {
                    if (!open) {
                         onClose();
                    }
               }}
          >
               <Drawer.Backdrop>
                    <Drawer.Content placement="right">
                         <Drawer.Dialog className="h-full flex flex-col w-[520px] max-w-[95vw]">
                              
                              {/* Header */}
                              <Drawer.Header className="pb-4 pt-6 px-6 border-b border-outline-variant/30">
                                   <Drawer.Heading>
                                        <span className="flex items-center gap-2.5 font-bold text-xl text-foreground">
                                             <SlidersHorizontal className="w-5 h-5 text-primary" />
                                             Edit Search & Filters
                                        </span>
                                   </Drawer.Heading>
                              </Drawer.Header>

                              {/* Body */}
                              <Drawer.Body className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                                   
                                   {/* Section 1: Route & Travel Details */}
                                   <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                             <span className="font-bold text-xs uppercase tracking-wider text-primary flex items-center gap-1.5">
                                                  <Plane className="w-4 h-4" /> Route
                                             </span>
                                             <button
                                                  type="button"
                                                  onClick={handleSwapAirports}
                                                  className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                                             >
                                                  <ArrowRightLeft className="w-3.5 h-3.5" /> Swap
                                             </button>
                                        </div>

                                        <div className="flex flex-col gap-3">
                                             <SearchableAirportDropdown
                                                  label="ORIGIN"
                                                  placeholder="Select origin airport"
                                                  airports={availableOriginAirports}
                                                  selectedId={originId}
                                                  onSelect={(id) => setOriginId(id ?? 1)}
                                             />

                                             <SearchableAirportDropdown
                                                  label="DESTINATION"
                                                  placeholder="Select destination airport"
                                                  airports={availableDestinationAirports}
                                                  selectedId={destinationId}
                                                  onSelect={(id) => setDestinationId(id ?? 2)}
                                             />
                                        </div>
                                   </div>

                                   {/* Section 2: Date & Passengers */}
                                   <div className="space-y-4 pt-2 border-t border-outline-variant/30">
                                        <span className="font-bold text-xs uppercase tracking-wider text-primary flex items-center gap-1.5">
                                             <CalendarDays className="w-4 h-4" /> Travel Date & Passengers
                                        </span>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                             <div className="flex flex-col gap-1">
                                                  <label htmlFor="drawer-date" className="text-sm font-bold text-on-surface">DATE</label>
                                                  <CustomDatePicker
                                                       value={dateValue}
                                                       onChange={(val) => {
                                                            setDateValue(val);
                                                            if (val) {
                                                                 setDateStr(val.toString());
                                                            }
                                                       }}
                                                  />
                                             </div>

                                             <div className="flex flex-col gap-1">
                                                  <label className="text-sm font-bold text-on-surface flex items-center gap-1">
                                                       <Users className="w-4 h-4 text-outline" /> PASSENGERS
                                                  </label>
                                                  <div className="h-14 flex items-center justify-between bg-surface-variant border border-outline-variant/50 rounded-md shadow-sm w-full px-3">
                                                       <button
                                                            type="button"
                                                            onClick={() => setPassengers(p => Math.max(1, p - 1))}
                                                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-outline-variant/50 text-foreground font-bold transition-colors cursor-pointer"
                                                       >
                                                            -
                                                       </button>
                                                       <span className="text-base font-bold text-foreground">
                                                            {passengers} {passengers === 1 ? 'Passenger' : 'Passengers'}
                                                       </span>
                                                       <button
                                                            type="button"
                                                            onClick={() => setPassengers(p => Math.min(9, p + 1))}
                                                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-outline-variant/50 text-foreground font-bold transition-colors cursor-pointer"
                                                       >
                                                            +
                                                       </button>
                                                  </div>
                                             </div>
                                        </div>
                                   </div>

                                   {/* Section 3: Airlines */}
                                   <div className="space-y-3 pt-2 border-t border-outline-variant/30">
                                        <div className="flex items-center justify-between">
                                             <span className="font-bold text-xs uppercase tracking-wider text-primary">
                                                  Airlines Filter
                                             </span>
                                             <div className="flex items-center gap-3 text-xs">
                                                  <button
                                                       type="button"
                                                       onClick={handleSelectAllAirlines}
                                                       className="text-primary hover:underline font-semibold cursor-pointer"
                                                  >
                                                       Select All
                                                  </button>
                                                  <span className="text-outline-variant">•</span>
                                                  <button
                                                       type="button"
                                                       onClick={handleClearAllAirlines}
                                                       className="text-outline hover:text-foreground font-semibold cursor-pointer"
                                                  >
                                                       Clear All
                                                  </button>
                                             </div>
                                        </div>

                                        <div className="flex flex-col gap-2.5 max-h-48 overflow-y-auto pr-1">
                                             {availableAirlines.length > 0 ? (
                                                  availableAirlines.map(airline => {
                                                       const isChecked = selectedAirlines.includes(airline);
                                                       return (
                                                            <div 
                                                                 key={airline}
                                                                 onClick={() => toggleAirline(airline)}
                                                                 className={`flex items-center justify-between p-2.5 rounded-lg border transition-all cursor-pointer ${
                                                                      isChecked 
                                                                           ? 'border-primary/40 bg-primary/5' 
                                                                           : 'border-outline-variant/20 hover:bg-surface-variant'
                                                                 }`}
                                                            >
                                                                 <span className="text-sm font-medium text-foreground">{airline}</span>
                                                                 <Checkbox
                                                                      isSelected={isChecked}
                                                                      onChange={() => toggleAirline(airline)}
                                                                 />
                                                            </div>
                                                       );
                                                  })
                                             ) : (
                                                  <p className="text-sm text-outline">No airlines found for this route.</p>
                                             )}
                                        </div>
                                   </div>

                                   {/* Section 4: Sort Results */}
                                   <div className="space-y-3 pt-2 border-t border-outline-variant/30">
                                        <span className="font-bold text-xs uppercase tracking-wider text-primary">
                                             Sort Results
                                        </span>

                                        <RadioGroup
                                             value={sortBy}
                                             onChange={(val) => setSortBy(val as FilterState['sortBy'])}
                                             className="flex flex-col gap-2"
                                        >
                                             {[
                                                  { value: 'none', label: 'Default Order' },
                                                  { value: 'price-asc', label: 'Price: Lowest first' },
                                                  { value: 'departure-asc', label: 'Departure: Earliest first' },
                                                  { value: 'duration-asc', label: 'Duration: Shortest first' },
                                             ].map((opt) => (
                                                  <Radio key={opt.value} value={opt.value}>
                                                       <Radio.Content>
                                                            <Radio.Control>
                                                                 <Radio.Indicator />
                                                            </Radio.Control>
                                                            <span className="text-sm font-medium">{opt.label}</span>
                                                       </Radio.Content>
                                                  </Radio>
                                             ))}
                                        </RadioGroup>
                                   </div>

                              </Drawer.Body>

                              {/* Footer */}
                              <Drawer.Footer className="flex justify-between items-center gap-3 pt-4 pb-6 px-6 border-t border-outline-variant/30 bg-surface">
                                   <Button
                                        variant="outline"
                                        className="rounded-md border-outline-variant text-on-surface-variant text-sm font-semibold"
                                        onPress={handleResetClick}
                                   >
                                        Reset to Default
                                   </Button>

                                   <div className="flex items-center gap-2">
                                        <Button
                                             variant="outline"
                                             className="rounded-md text-sm font-semibold"
                                             onPress={onClose}
                                        >
                                             Cancel
                                        </Button>

                                        <Button
                                             variant="primary"
                                             className="rounded-md bg-primary text-on-primary px-6 font-bold text-sm"
                                             onPress={handleApplyFilters}
                                        >
                                             Apply Filters
                                        </Button>
                                   </div>
                              </Drawer.Footer>

                         </Drawer.Dialog>
                    </Drawer.Content>
               </Drawer.Backdrop>
          </Drawer>
     );
};

export default EditFiltersDrawer;
