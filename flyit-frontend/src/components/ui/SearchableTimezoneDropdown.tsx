import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@heroui/react';
import { Search, Globe, ChevronDown, Check, X } from 'lucide-react';

interface TimezoneOption {
  id: string;
  name: string;
  offset: string;
  searchKey: string;
}

interface SearchableTimezoneDropdownProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onChange: (value: string) => void;
  isInvalid?: boolean;
  errorMessage?: string;
}

// Helper to compute GMT/UTC offset string for a given timezone
const getOffsetString = (tz: string): string => {
  try {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      timeZoneName: 'shortOffset',
    });
    const parts = formatter.formatToParts(now);
    const offset = parts.find((p) => p.type === 'timeZoneName')?.value;
    return offset || '';
  } catch {
    return '';
  }
};

export const SearchableTimezoneDropdown: React.FC<SearchableTimezoneDropdownProps> = ({
  label = 'Time Zone ID',
  placeholder = 'Select or search timezone (e.g. Asia/Kolkata)',
  value,
  onChange,
  isInvalid,
  errorMessage,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Generate complete list of timezones with offsets
  const allTimezones = useMemo<TimezoneOption[]>(() => {
    let zones: string[] = [];
    try {
      if (typeof Intl !== 'undefined' && 'supportedValuesOf' in Intl) {
        zones = Intl.supportedValuesOf('timeZone');
      }
    } catch {
      zones = [];
    }

    // Ensure essential timezones and aliases are present
    const essentials = [
      'Asia/Kolkata',
      'Asia/Calcutta',
      'UTC',
      'Asia/Dubai',
      'Asia/Singapore',
      'Asia/Tokyo',
      'Asia/Bangkok',
      'Europe/London',
      'Europe/Paris',
      'Europe/Berlin',
      'America/New_York',
      'America/Chicago',
      'America/Los_Angeles',
      'America/Toronto',
      'Australia/Sydney',
    ];

    const combined = Array.from(new Set([...essentials, ...zones]));
    combined.sort((a, b) => a.localeCompare(b));

    return combined.map((tz) => {
      const offset = getOffsetString(tz);
      const isIndia = tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta';
      const searchKey = `${tz.toLowerCase()} ${offset.toLowerCase()} ${isIndia ? 'india ist kolkata calcutta' : ''}`;
      return {
        id: tz,
        name: tz,
        offset,
        searchKey,
      };
    });
  }, []);

  // Filter timezones based on query
  const filteredTimezones = useMemo(() => {
    if (!searchQuery.trim()) {
      return allTimezones.slice(0, 100);
    }
    const q = searchQuery.toLowerCase().trim();
    return allTimezones
      .filter((tz) => tz.searchKey.includes(q))
      .slice(0, 100);
  }, [allTimezones, searchQuery]);

  // Selected timezone option
  const selectedTz = useMemo(() => {
    if (!value) return null;
    return allTimezones.find((tz) => tz.id === value) || {
      id: value,
      name: value,
      offset: getOffsetString(value),
      searchKey: value.toLowerCase(),
    };
  }, [value, allTimezones]);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
    }
  }, [isOpen]);

  const handleSelect = (tzId: string) => {
    onChange(tzId);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
  };

  return (
    <div className="w-full flex flex-col gap-1">
      {label && (
        <label className="text-xs font-semibold text-foreground">
          {label}
        </label>
      )}

      <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger>
          <div
            className={`w-full h-10 px-3 rounded-lg border bg-surface flex items-center justify-between cursor-pointer transition-all ${
              isInvalid
                ? 'border-danger text-danger'
                : 'border-outline-variant/40 hover:border-outline-variant/80'
            }`}
            tabIndex={0}
            role="button"
            aria-label={label}
          >
            <div className="flex items-center gap-2 truncate">
              <Globe className="w-4 h-4 text-primary shrink-0" />
              {selectedTz ? (
                <span className="text-sm font-semibold text-foreground truncate">
                  {selectedTz.name}{' '}
                  {selectedTz.offset && (
                    <span className="text-xs font-mono text-outline">
                      ({selectedTz.offset})
                    </span>
                  )}
                </span>
              ) : (
                <span className="text-sm text-tertiary/60 truncate">
                  {placeholder}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {value && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1 rounded-md text-tertiary hover:text-foreground hover:bg-surface-variant transition-colors"
                  title="Clear timezone"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <ChevronDown
                className={`w-4 h-4 text-tertiary transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </div>
          </div>
        </PopoverTrigger>

        <PopoverContent
          className="w-[90vw] sm:w-[360px] max-h-[380px] overflow-hidden p-0 border border-outline-variant/30 shadow-2xl bg-surface rounded-2xl z-50"
          placement="bottom start"
          offset={6}
        >
          <div className="w-full flex flex-col h-full">
            {/* Search input header */}
            <div className="p-3 border-b border-outline-variant/20 bg-surface flex items-center gap-2">
              <Search className="w-4 h-4 text-tertiary shrink-0" />
              <input
                ref={searchInputRef}
                autoFocus
                placeholder="Search city, region, GMT offset..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-sm bg-transparent outline-none text-foreground placeholder:text-tertiary/60"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 rounded-md text-tertiary hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Scrollable List */}
            <div
              className="w-full flex flex-col divide-y divide-outline-variant/10 overflow-y-auto p-1.5"
              style={{ maxHeight: '280px' }}
            >
              {filteredTimezones.length > 0 ? (
                filteredTimezones.map((tz) => {
                  const isSelected = value === tz.id;
                  return (
                    <div
                      key={tz.id}
                      className={`px-3 py-2.5 rounded-xl cursor-pointer flex items-center justify-between transition-colors text-left ${
                        isSelected
                          ? 'bg-primary text-on-primary font-bold'
                          : 'hover:bg-surface-variant text-foreground'
                      }`}
                      onClick={() => handleSelect(tz.id)}
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <span className="text-sm font-semibold block truncate">
                          {tz.name}
                        </span>
                        {tz.offset && (
                          <span
                            className={`text-xs font-mono block ${
                              isSelected ? 'text-on-primary/80' : 'text-outline'
                            }`}
                          >
                            {tz.offset}
                          </span>
                        )}
                      </div>
                      {isSelected && (
                        <Check className="w-4 h-4 text-on-primary shrink-0" />
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="p-6 text-center text-xs text-outline space-y-2">
                  <p>No matching timezones found.</p>
                  {searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => handleSelect(searchQuery.trim())}
                      className="text-primary hover:underline font-bold text-xs"
                    >
                      Use "{searchQuery.trim()}" as custom timezone ID
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {errorMessage && (
        <span className="text-danger text-xs mt-0.5">{errorMessage}</span>
      )}
    </div>
  );
};
