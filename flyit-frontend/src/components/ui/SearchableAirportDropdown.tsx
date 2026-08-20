import React, { useState, useEffect } from 'react';
import { Popover, PopoverTrigger, PopoverContent, Input } from '@heroui/react';

interface SearchableDropdownProps {
  label: string;
  placeholder: string;
  airports: any[];
  selectedId: number | undefined;
  onSelect: (id: number | undefined) => void;
}

export const SearchableAirportDropdown: React.FC<SearchableDropdownProps> = ({ label, placeholder, airports, selectedId, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Clear inner search query whenever the popover closes
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
    }
  }, [isOpen]);

  const selectedAirport = airports.find(a => a.id === selectedId);
  const displayValue = selectedAirport
    ? `${selectedAirport.iataCode} - ${selectedAirport.city?.name || selectedAirport.name}`
    : "";

  const filtered = airports.filter(a => {
    if (!searchQuery) return true;
    const search = searchQuery.toLowerCase();
    return a.iataCode.toLowerCase().includes(search) ||
      a.name.toLowerCase().includes(search) ||
      (a.city?.name && a.city.name.toLowerCase().includes(search));
  });

  return (
    <div className="flex flex-col gap-1 flex-1 w-full md:w-auto">
      <label className='text-lg font-bold text-on-surface'>{label}</label>
      <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger>
          <div className="w-full cursor-pointer">
            <Input
              className="w-full h-14 bg-surface-variant border border-outline-variant/50 rounded-md pointer-events-none text-lg font-bold"
              placeholder={placeholder}
              value={displayValue}
              readOnly
            />
          </div>
        </PopoverTrigger>
        <PopoverContent
          className="w-[90vw] md:w-[340px] max-h-[350px] overflow-hidden p-0 border border-outline-variant/30 shadow-lg bg-surface"
          placement='bottom start'
          offset={8}
        >
          <div className="w-full flex flex-col h-full">
            {/* Sticky Search Bar */}
            <div className="p-2 border-b border-outline-variant/30 bg-surface">
              <Input
                autoFocus
                placeholder="Search airport, city, code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-base"
              />
            </div>

            {/* Scrollable Results List */}
            <div className="w-full flex flex-col gap-1 overflow-y-auto p-2" style={{ maxHeight: '280px' }}>
              {filtered.length > 0 ? filtered.map(airport => (
                <div
                  key={airport.id}
                  className="px-4 py-3 hover:bg-secondary hover:text-on-secondary cursor-pointer rounded-md flex flex-col transition-colors w-full"
                  onClick={() => {
                    onSelect(airport.id);
                    setIsOpen(false);
                  }}
                >
                  <span className="text-base font-bold">{airport.iataCode}</span>
                  <span className="text-sm opacity-80">{airport.city?.name || airport.name}</span>
                </div>
              )) : (
                <div className="p-4 text-sm text-default-500 text-center">No airports found</div>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
