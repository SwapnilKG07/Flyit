import { Typography } from '@heroui/react';
import React from 'react'

interface CabinSelectionProps {
     economyPrice: number | undefined;
     businessPrice: number | undefined;
     firstClassPrice: number | undefined;
     selectedCabin: "ECONOMY" | "BUSINESS" | "FIRST" | null;
     onSelectCabin: (cabin: "ECONOMY" | "BUSINESS" | "FIRST", price: number) => void;
}

const CabinSelection: React.FC<CabinSelectionProps> = ({
     economyPrice,
     businessPrice,
     firstClassPrice,
     selectedCabin,
     onSelectCabin
}) => {
     type CabinOption = {
          id: string;
          title: string;
          price: number | undefined;
          features: string[];
          icon?: string;
          isRecommended?: boolean;
     };

     const cabins: CabinOption[] = [
          {
               id: "ECONOMY",
               title: "Economy",
               price: economyPrice,
               features: ["1x Cabin bag", "Meals available for purchase", "Standard pitch seat"],
               icon: "Armchair"
          },
          {
               id: "BUSINESS",
               title: "Business",
               price: businessPrice,
               features: ["2x Cabin, 1x Checked", "Premium dining included", "Lie-flat seat", "Lounge access"],
               isRecommended: true
          },
          {
               id: "FIRST",
               title: "First Class",
               price: firstClassPrice,
               features: ["2x Cabin, 3x Checked", "Fine dining on demand", "Private suite", "Spa & Lounge access"]
          }
     ];

     return (
          <div className='flex-1 flex flex-col gap-6'>
               <Typography type="h1" className="text-3xl font-bold">Step 1: Select your cabin</Typography>
               <Typography type="body" className="text-outline">Choose the level of comfort for your journey.</Typography>

               <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
                    {cabins.map((cabin) => {
                         const isSelected = selectedCabin === cabin.id;
                         return (
                              <div
                                   key={cabin.id}
                                   className={`relative flex flex-col p-6 rounded-lg border-2 bg-surface transition-all ${isSelected ? 'border-primary shadow-md' : 'border-outline-variant/30 hover:border-outline-variant/60'
                                        }`}
                              >
                                   {/* Recommended Badge */}
                                   {cabin.isRecommended && (
                                        <div className="absolute top-[-2px] right-[-2px] bg-secondary text-on-secondary text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-md">
                                             Recommended
                                        </div>
                                   )}

                                   {/* Header */}
                                   <div className="flex justify-between items-center mb-2 mt-2">
                                        <Typography type="h3" className="text-xl font-bold">{cabin.title}</Typography>
                                   </div>

                                   {/* Price */}
                                   <Typography type="h1" className="text-3xl xl:text-4xl font-bold text-primary mb-6">
                                        ₹{cabin.price?.toLocaleString('en-IN')}
                                   </Typography>

                                   {/* Features List */}
                                   <div className="flex-1 flex flex-col gap-4 mb-8">
                                        {cabin.features.map((feature, idx) => (
                                             <div key={idx} className="flex items-start gap-3">
                                                  <div className="w-1.5 h-1.5 rounded-full bg-outline-variant mt-2 shrink-0"></div>
                                                  <Typography type="body" className="text-on-surface-variant text-sm font-medium">
                                                       {feature}
                                                  </Typography>
                                             </div>
                                        ))}
                                   </div>

                                   {/* Select Button */}
                                   <button
                                        onClick={() => cabin.price && onSelectCabin(cabin.id as "ECONOMY" | "BUSINESS" | "FIRST", cabin.price)}
                                        className={`w-full py-3 text-base font-bold rounded-md cursor-pointer transition-colors ${isSelected
                                                  ? 'bg-primary text-on-primary'
                                                  : 'bg-transparent border border-outline-variant/50 text-foreground hover:bg-surface-variant/50'
                                             }`}
                                   >
                                        {isSelected ? 'Selected' : 'Select'}
                                   </button>
                              </div>
                         );
                    })}
               </div>
          </div>
     )
}

export default CabinSelection