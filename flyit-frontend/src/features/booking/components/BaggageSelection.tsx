import React from 'react';
import { Briefcase, Luggage, Utensils, Zap, Check, Plus, Minus, Info } from 'lucide-react';

export interface AncillarySelectionState {
     extraCabinBagCount: number;
     checkedBag20kgCount: number;
     checkedBag32kgCount: number;
     mealCount: number;
     priorityBoardingCount: number;
}

export const ANCILLARY_PRICES = {
     EXTRA_CABIN_BAG: 699,
     CHECKED_BAG_20KG: 999,
     CHECKED_BAG_32KG: 1999,
     MEAL: 399,
     PRIORITY_BOARDING: 499,
};

export const calculateAncillaryTotal = (state: AncillarySelectionState): number => {
     return (
          state.extraCabinBagCount * ANCILLARY_PRICES.EXTRA_CABIN_BAG +
          state.checkedBag20kgCount * ANCILLARY_PRICES.CHECKED_BAG_20KG +
          state.checkedBag32kgCount * ANCILLARY_PRICES.CHECKED_BAG_32KG +
          state.mealCount * ANCILLARY_PRICES.MEAL +
          state.priorityBoardingCount * ANCILLARY_PRICES.PRIORITY_BOARDING
     );
};

interface BaggageSelectionProps {
     passengerCount: number;
     selectedCabin: "ECONOMY" | "BUSINESS" | "FIRST" | null;
     ancillaries: AncillarySelectionState;
     onChange: (updated: AncillarySelectionState) => void;
}

const BaggageSelection: React.FC<BaggageSelectionProps> = ({
     passengerCount,
     selectedCabin,
     ancillaries,
     onChange,
}) => {
     const handleUpdate = (field: keyof AncillarySelectionState, delta: number, max?: number) => {
          const current = ancillaries[field];
          let next = current + delta;
          if (next < 0) next = 0;
          if (max !== undefined && next > max) next = max;
          onChange({
               ...ancillaries,
               [field]: next,
          });
     };

     const subtotal = calculateAncillaryTotal(ancillaries);

     return (
          <div className="flex flex-col gap-6 w-full animate-in fade-in duration-300">
               <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Select Baggage & Extras</h1>
                    <p className="text-outline mt-1 text-sm">
                         Review your included allowances and add extra check-in baggage or comfort services for your trip.
                    </p>
               </div>

               {/* Included Allowance Info Banner */}
               <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-start gap-3">
                    <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div className="text-sm">
                         <span className="font-bold text-foreground">
                              {selectedCabin ? `${selectedCabin} Class Allowance: ` : 'Standard Allowance: '}
                         </span>
                         <span className="text-outline">
                              Each passenger ({passengerCount} {passengerCount === 1 ? 'passenger' : 'passengers'}) is automatically entitled to{' '}
                              <strong>1 Personal Item</strong> (fits under seat) and <strong>1 Cabin Bag</strong> (up to 7kg in overhead bin) for free.
                         </span>
                    </div>
               </div>

               {/* Baggage Options Grid */}
               <div>
                    <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                         <Luggage className="w-5 h-5 text-primary" />
                         Baggage Allowance
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {/* Personal Item (Included) */}
                         <div className="bg-surface border border-outline-variant/30 rounded-xl p-5 shadow-xs flex flex-col justify-between">
                              <div>
                                   <div className="flex items-center justify-between mb-3">
                                        <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                             <Briefcase className="w-5 h-5" />
                                        </div>
                                        <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full">
                                             <Check className="w-3.5 h-3.5" />
                                             Included (Free)
                                        </span>
                                   </div>
                                   <h3 className="font-bold text-foreground text-base">Personal Item (Under-seat)</h3>
                                   <p className="text-xs text-outline mt-1">
                                        Small backpack, purse, or laptop bag up to 7kg. Must fit under seat in front of you.
                                   </p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                                   <span className="text-xs font-semibold text-outline">
                                        {passengerCount} {passengerCount === 1 ? 'Item' : 'Items'} included
                                   </span>
                                   <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">₹0</span>
                              </div>
                         </div>

                         {/* Additional Cabin Bag */}
                         <div className={`bg-surface border rounded-xl p-5 shadow-xs flex flex-col justify-between transition-colors ${
                              ancillaries.extraCabinBagCount > 0 ? 'border-primary ring-1 ring-primary/30' : 'border-outline-variant/30'
                         }`}>
                              <div>
                                   <div className="flex items-center justify-between mb-3">
                                        <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                             <Luggage className="w-5 h-5" />
                                        </div>
                                        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                                             Overhead Locker
                                        </span>
                                   </div>
                                   <h3 className="font-bold text-foreground text-base">Extra Cabin Bag (10kg)</h3>
                                   <p className="text-xs text-outline mt-1">
                                        Need more overhead space? Add an extra trolley bag (max 10kg, 55x40x20cm).
                                   </p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                                   <span className="text-sm font-bold text-foreground">
                                        ₹{ANCILLARY_PRICES.EXTRA_CABIN_BAG} <span className="text-xs font-normal text-outline">/ bag</span>
                                   </span>
                                   <div className="flex items-center gap-2">
                                        <button
                                             type="button"
                                             onClick={() => handleUpdate('extraCabinBagCount', -1)}
                                             disabled={ancillaries.extraCabinBagCount <= 0}
                                             className="w-8 h-8 rounded-lg border border-outline-variant/40 flex items-center justify-center text-foreground hover:bg-outline-variant/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                        >
                                             <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="w-6 text-center font-bold text-sm">{ancillaries.extraCabinBagCount}</span>
                                        <button
                                             type="button"
                                             onClick={() => handleUpdate('extraCabinBagCount', 1, passengerCount * 2)}
                                             className="w-8 h-8 rounded-lg border border-outline-variant/40 flex items-center justify-center text-foreground hover:bg-outline-variant/10 cursor-pointer transition-colors"
                                        >
                                             <Plus className="w-3.5 h-3.5" />
                                        </button>
                                   </div>
                              </div>
                         </div>

                         {/* Standard Checked Bag 20kg */}
                         <div className={`bg-surface border rounded-xl p-5 shadow-xs flex flex-col justify-between transition-colors ${
                              ancillaries.checkedBag20kgCount > 0 ? 'border-primary ring-1 ring-primary/30' : 'border-outline-variant/30'
                         }`}>
                              <div>
                                   <div className="flex items-center justify-between mb-3">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                             <Luggage className="w-5 h-5" />
                                        </div>
                                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                                             Popular
                                        </span>
                                   </div>
                                   <h3 className="font-bold text-foreground text-base">Standard Checked Bag (20kg)</h3>
                                   <p className="text-xs text-outline mt-1">
                                        Checked at airport counter. Ideal for clothing and personal luggage for long stays.
                                   </p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                                   <span className="text-sm font-bold text-foreground">
                                        ₹{ANCILLARY_PRICES.CHECKED_BAG_20KG} <span className="text-xs font-normal text-outline">/ bag</span>
                                   </span>
                                   <div className="flex items-center gap-2">
                                        <button
                                             type="button"
                                             onClick={() => handleUpdate('checkedBag20kgCount', -1)}
                                             disabled={ancillaries.checkedBag20kgCount <= 0}
                                             className="w-8 h-8 rounded-lg border border-outline-variant/40 flex items-center justify-center text-foreground hover:bg-outline-variant/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                        >
                                             <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="w-6 text-center font-bold text-sm">{ancillaries.checkedBag20kgCount}</span>
                                        <button
                                             type="button"
                                             onClick={() => handleUpdate('checkedBag20kgCount', 1, passengerCount * 3)}
                                             className="w-8 h-8 rounded-lg border border-outline-variant/40 flex items-center justify-center text-foreground hover:bg-outline-variant/10 cursor-pointer transition-colors"
                                        >
                                             <Plus className="w-3.5 h-3.5" />
                                        </button>
                                   </div>
                              </div>
                         </div>

                         {/* Heavy Checked Bag 32kg */}
                         <div className={`bg-surface border rounded-xl p-5 shadow-xs flex flex-col justify-between transition-colors ${
                              ancillaries.checkedBag32kgCount > 0 ? 'border-primary ring-1 ring-primary/30' : 'border-outline-variant/30'
                         }`}>
                              <div>
                                   <div className="flex items-center justify-between mb-3">
                                        <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                                             <Luggage className="w-5 h-5" />
                                        </div>
                                        <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                                             Max Allowance
                                        </span>
                                   </div>
                                   <h3 className="font-bold text-foreground text-base">Heavy Checked Bag (32kg)</h3>
                                   <p className="text-xs text-outline mt-1">
                                        For bulky equipment, sports gear, or heavy suitcases up to aviation limit (32kg).
                                   </p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                                   <span className="text-sm font-bold text-foreground">
                                        ₹{ANCILLARY_PRICES.CHECKED_BAG_32KG} <span className="text-xs font-normal text-outline">/ bag</span>
                                   </span>
                                   <div className="flex items-center gap-2">
                                        <button
                                             type="button"
                                             onClick={() => handleUpdate('checkedBag32kgCount', -1)}
                                             disabled={ancillaries.checkedBag32kgCount <= 0}
                                             className="w-8 h-8 rounded-lg border border-outline-variant/40 flex items-center justify-center text-foreground hover:bg-outline-variant/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                        >
                                             <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="w-6 text-center font-bold text-sm">{ancillaries.checkedBag32kgCount}</span>
                                        <button
                                             type="button"
                                             onClick={() => handleUpdate('checkedBag32kgCount', 1, passengerCount * 2)}
                                             className="w-8 h-8 rounded-lg border border-outline-variant/40 flex items-center justify-center text-foreground hover:bg-outline-variant/10 cursor-pointer transition-colors"
                                        >
                                             <Plus className="w-3.5 h-3.5" />
                                        </button>
                                   </div>
                              </div>
                         </div>
                    </div>
               </div>

               {/* In-Flight Add-ons */}
               <div>
                    <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                         <Utensils className="w-5 h-5 text-primary" />
                         In-Flight Dining & Fast Track
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {/* Gourmet Meal */}
                         <div className={`bg-surface border rounded-xl p-5 shadow-xs flex flex-col justify-between transition-colors ${
                              ancillaries.mealCount > 0 ? 'border-primary ring-1 ring-primary/30' : 'border-outline-variant/30'
                         }`}>
                              <div>
                                   <div className="flex items-center justify-between mb-3">
                                        <div className="w-10 h-10 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                                             <Utensils className="w-5 h-5" />
                                        </div>
                                        <span className="text-xs font-bold text-orange-600 dark:text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded">
                                             Fresh & Warm
                                        </span>
                                   </div>
                                   <h3 className="font-bold text-foreground text-base">Chef's Gourmet Meal & Beverage</h3>
                                   <p className="text-xs text-outline mt-1">
                                        Enjoy a freshly prepared hot entrée, dessert, and beverage choice on board.
                                   </p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                                   <span className="text-sm font-bold text-foreground">
                                        ₹{ANCILLARY_PRICES.MEAL} <span className="text-xs font-normal text-outline">/ meal</span>
                                   </span>
                                   <div className="flex items-center gap-2">
                                        <button
                                             type="button"
                                             onClick={() => handleUpdate('mealCount', -1)}
                                             disabled={ancillaries.mealCount <= 0}
                                             className="w-8 h-8 rounded-lg border border-outline-variant/40 flex items-center justify-center text-foreground hover:bg-outline-variant/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                        >
                                             <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="w-6 text-center font-bold text-sm">{ancillaries.mealCount}</span>
                                        <button
                                             type="button"
                                             onClick={() => handleUpdate('mealCount', 1, passengerCount * 2)}
                                             className="w-8 h-8 rounded-lg border border-outline-variant/40 flex items-center justify-center text-foreground hover:bg-outline-variant/10 cursor-pointer transition-colors"
                                        >
                                             <Plus className="w-3.5 h-3.5" />
                                        </button>
                                   </div>
                              </div>
                         </div>

                         {/* Priority Boarding */}
                         <div className={`bg-surface border rounded-xl p-5 shadow-xs flex flex-col justify-between transition-colors ${
                              ancillaries.priorityBoardingCount > 0 ? 'border-primary ring-1 ring-primary/30' : 'border-outline-variant/30'
                         }`}>
                              <div>
                                   <div className="flex items-center justify-between mb-3">
                                        <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                                             <Zap className="w-5 h-5" />
                                        </div>
                                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                                             Fast Lane
                                        </span>
                                   </div>
                                   <h3 className="font-bold text-foreground text-base">Priority Boarding & Luggage</h3>
                                   <p className="text-xs text-outline mt-1">
                                        Skip gate lines with priority boarding and enjoy fast-track luggage delivery at arrival.
                                   </p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                                   <span className="text-sm font-bold text-foreground">
                                        ₹{ANCILLARY_PRICES.PRIORITY_BOARDING} <span className="text-xs font-normal text-outline">/ person</span>
                                   </span>
                                   <div className="flex items-center gap-2">
                                        <button
                                             type="button"
                                             onClick={() => handleUpdate('priorityBoardingCount', -1)}
                                             disabled={ancillaries.priorityBoardingCount <= 0}
                                             className="w-8 h-8 rounded-lg border border-outline-variant/40 flex items-center justify-center text-foreground hover:bg-outline-variant/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                        >
                                             <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="w-6 text-center font-bold text-sm">{ancillaries.priorityBoardingCount}</span>
                                        <button
                                             type="button"
                                             onClick={() => handleUpdate('priorityBoardingCount', 1, passengerCount)}
                                             className="w-8 h-8 rounded-lg border border-outline-variant/40 flex items-center justify-center text-foreground hover:bg-outline-variant/10 cursor-pointer transition-colors"
                                        >
                                             <Plus className="w-3.5 h-3.5" />
                                        </button>
                                   </div>
                              </div>
                         </div>
                    </div>
               </div>

               {/* Ancillaries Subtotal Banner */}
               {subtotal > 0 && (
                    <div className="p-4 bg-surface border border-primary/30 rounded-xl flex items-center justify-between shadow-xs">
                         <div>
                              <p className="text-xs font-semibold text-outline">Baggage & Extras Subtotal</p>
                              <p className="text-sm font-bold text-foreground">Added to ticket total</p>
                         </div>
                         <div className="text-right">
                              <span className="text-xl font-bold text-primary font-mono">+₹{subtotal.toLocaleString('en-IN')}</span>
                         </div>
                    </div>
               )}
          </div>
     );
};

export default BaggageSelection;
