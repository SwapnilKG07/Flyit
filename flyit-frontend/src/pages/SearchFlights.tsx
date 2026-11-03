import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppNavbar from '../components/layout/AppNavbar';
import type { SearchFlightsParams } from '../types';
import { useSearchFlights } from '../features/flights/hooks';
import DisplayCurrentSearchConfig from '../features/flights/components/DisplayCurrentSearchConfig';
import FlightsDisplayCard from '../features/flights/components/FlightsDisplayCard';
import EditFiltersDrawer, { type FilterState } from '../features/flights/components/EditFiltersDrawer';
import { Button, Card, Checkbox, Typography } from '@heroui/react';
import { SlidersHorizontal, PlaneTakeoff, RotateCcw, CalendarDays } from 'lucide-react';
import toast from 'react-hot-toast';
import { getFlightPricing } from '../utils/pricingUtils';

// Helper functions for timezone-safe local date manipulation (YYYY-MM-DD)
const padZero = (n: number) => String(n).padStart(2, '0');
const formatLocalDate = (d: Date): string =>
  `${d.getFullYear()}-${padZero(d.getMonth() + 1)}-${padZero(d.getDate())}`;

const parseLocalDate = (dateStr: string): Date => {
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  return new Date();
};

const SearchFlights: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const departureAirportId = Number.parseInt(params.get("origin") ?? "1");
  const arrivalAirportId = Number.parseInt(params.get("destination") ?? "2");
  const rawDate = params.get("date");
  const todayStr = formatLocalDate(new Date());
  const date = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) && rawDate >= todayStr
    ? rawDate
    : todayStr;
  const passengers = Math.max(1, Number.parseInt(params.get("passengers") ?? "1") || 1);

  // Search parameters derived from URL query string
  const searchFlightFilters = useMemo<SearchFlightsParams>(() => ({
    departureAirportId,
    arrivalAirportId,
    date
  }), [departureAirportId, arrivalAirportId, date]);

  // Drawer state
  const [isFiltersDrawerOpen, setIsFiltersDrawerOpen] = useState(false);

  // Airline filter and sorting state
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<FilterState['sortBy']>('none');

  // Flexible Date Carousel: -3 to +3 days from currently searched date (timezone safe)
  const dateStripOptions = useMemo(() => {
    const baseDate = parseLocalDate(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const offsets = [-3, -2, -1, 0, 1, 2, 3];
    return offsets.map(offset => {
      const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offset);
      d.setHours(0, 0, 0, 0);

      const isPast = d.getTime() < today.getTime();
      const dateString = formatLocalDate(d);
      const isSelected = dateString === date;

      return {
        dateString,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        formatted: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
        isSelected,
        isPast
      };
    }).filter(opt => !opt.isPast);
  }, [date]);

  const handleSelectCarouselDate = (newDateStr: string) => {
    if (newDateStr === date) return;
    const newParams = new URLSearchParams(params);
    newParams.set("date", newDateStr);
    setParams(newParams);
    toast.success(`Switched to ${newDateStr}`);
  };

  const { flightsSearchResponse, error, loading } = useSearchFlights(searchFlightFilters);

  // Unique airlines from search results
  const availableAirlines = useMemo(() => {
    return Array.from(new Set(flightsSearchResponse.map(f => f.airlineName).filter(Boolean)));
  }, [flightsSearchResponse]);

  // Desktop sidebar airline checkbox toggle
  const handleToggleAirline = (airline: string) => {
    if (selectedAirlines.includes(airline)) {
      setSelectedAirlines(selectedAirlines.filter(a => a !== airline));
    } else {
      setSelectedAirlines([...selectedAirlines, airline]);
    }
  };

  const handleClearAllAirlines = () => {
    setSelectedAirlines([]);
  };

  const handleResetFilters = () => {
    setSelectedAirlines([]);
    setSortBy('none');
    toast.success('Filters reset to default');
  };

  const handleApplyDrawerFilters = (newFilters: FilterState) => {
    const newParams = new URLSearchParams(params);
    newParams.set("origin", newFilters.departureAirportId.toString());
    newParams.set("destination", newFilters.arrivalAirportId.toString());
    newParams.set("date", newFilters.date);
    newParams.set("passengers", newFilters.passengers.toString());
    setParams(newParams);

    setSelectedAirlines(newFilters.selectedAirlines);
    setSortBy(newFilters.sortBy);
    toast.success('Filters updated');
  };

  // Filtered and sorted flight cards
  const displayedFlights = useMemo(() => {
    let list = [...flightsSearchResponse];

    // Filter out flights that have already departed
    const now = Date.now();
    list = list.filter(f => {
      if (!f.departureDateTime) return false;
      return new Date(f.departureDateTime).getTime() > now;
    });

    // Filter by airlines if any are selected
    if (selectedAirlines.length > 0) {
      list = list.filter(f => selectedAirlines.includes(f.airlineName));
    }

    // Sort list
    if (sortBy === 'price-asc') {
      list.sort((a, b) => getFlightPricing(a).economyPrice - getFlightPricing(b).economyPrice);
    } else if (sortBy === 'departure-asc') {
      list.sort((a, b) => {
        const timeA = a.departureDateTime ? new Date(a.departureDateTime).getTime() : 0;
        const timeB = b.departureDateTime ? new Date(b.departureDateTime).getTime() : 0;
        return timeA - timeB;
      });
    } else if (sortBy === 'duration-asc') {
      const getDurationMs = (f: typeof list[0]) => {
        if (!f.departureDateTime || !f.arrivalDateTime) return 0;
        return new Date(f.arrivalDateTime).getTime() - new Date(f.departureDateTime).getTime();
      };
      list.sort((a, b) => getDurationMs(a) - getDurationMs(b));
    }

    return list;
  }, [flightsSearchResponse, selectedAirlines, sortBy]);

  const activeFiltersCount = (selectedAirlines.length > 0 ? 1 : 0) + (sortBy !== 'none' ? 1 : 0);

  return (
    <div className="min-h-screen bg-background pb-16">
      <AppNavbar />
      
      {/* Search Header Bar with Edit Filters button */}
      <DisplayCurrentSearchConfig 
        data={searchFlightFilters}
        passengers={passengers}
        activeFiltersCount={activeFiltersCount}
        onEditFilters={() => setIsFiltersDrawerOpen(true)}
      />

      {/* Main Content Area */}
      <main className="w-full px-4 sm:px-6 lg:px-8 py-3 space-y-4">
        {/* Flexible Date Carousel Strip */}
        <div className="bg-surface border border-outline-variant/30 rounded-2xl p-2.5 shadow-xs flex items-center gap-2 overflow-x-auto">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-outline uppercase tracking-wider shrink-0 border-r border-outline-variant/30 mr-1">
            <CalendarDays className="w-4 h-4 text-primary" />
            <span>Dates</span>
          </div>
          {dateStripOptions.map((opt) => (
            <button
              key={opt.dateString}
              type="button"
              onClick={() => !opt.isSelected && handleSelectCarouselDate(opt.dateString)}
              className={`flex-1 min-w-[88px] sm:min-w-[105px] py-2 px-3 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                opt.isSelected
                  ? 'bg-primary text-on-primary font-bold shadow-xs scale-102 ring-1 ring-primary'
                  : 'bg-surface-variant/40 hover:bg-surface-variant text-foreground border border-outline-variant/20 hover:border-primary/40'
              }`}
            >
              <span className={`text-[11px] uppercase tracking-wider font-semibold ${opt.isSelected ? 'text-on-primary/80' : 'text-outline'}`}>
                {opt.dayName}
              </span>
              <span className="text-sm font-bold mt-0.5">
                {opt.formatted}
              </span>
            </button>
          ))}
        </div>

        {/* Results title and mobile filter button */}
        <div className="flex items-center justify-between">
          <div>
            <Typography type="h2" className="text-xl md:text-2xl font-bold text-foreground">
              Available Flights
            </Typography>
            <p className="text-sm text-outline mt-0.5">
              {loading ? 'Searching flights...' : `${displayedFlights.length} flight${displayedFlights.length === 1 ? '' : 's'} found`}
            </p>
          </div>

          <Button
            variant="secondary"
            className="lg:hidden flex items-center gap-2 bg-surface border border-outline-variant/40 rounded-md text-sm font-semibold h-10 px-4 cursor-pointer"
            onPress={() => setIsFiltersDrawerOpen(true)}
          >
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span className="bg-primary text-on-primary text-xs px-1.5 py-0.2 rounded-full font-bold">
                {activeFiltersCount}
              </span>
            )}
          </Button>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-8">
          
          {/* Left Sidebar - Filters (Desktop) */}
          <div className="hidden lg:flex w-[280px] flex-col gap-4 flex-shrink-0">
            
            {/* Quick Edit Search Card */}
            <Card className="w-full bg-surface rounded-xl p-5 shadow-xs border border-outline-variant/30">
              <div className="flex items-center justify-between mb-4">
                <Typography type="h3" className="font-bold text-foreground text-base">
                  Search & Filters
                </Typography>
                <Button
                  variant="tertiary"
                  size="sm"
                  className="text-xs font-semibold text-primary h-7 px-2 cursor-pointer"
                  onPress={() => setIsFiltersDrawerOpen(true)}
                >
                  Edit All
                </Button>
              </div>

              {/* Airlines Section */}
              <div className="pt-2 border-t border-outline-variant/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-outline">
                    Airlines
                  </span>
                  {selectedAirlines.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAllAirlines}
                      className="text-[11px] text-primary hover:underline font-semibold cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                
                <div className="flex flex-col gap-2.5 max-h-56 overflow-y-auto pr-1">
                  {availableAirlines.map(airline => {
                    const isChecked = selectedAirlines.length === 0 || selectedAirlines.includes(airline);
                    return (
                      <div 
                        key={airline} 
                        className="flex items-center justify-between hover:bg-surface-variant/40 p-1.5 rounded-md cursor-pointer transition-colors"
                        onClick={() => handleToggleAirline(airline)}
                      >
                        <span className="text-sm font-medium text-foreground">{airline}</span>
                        <Checkbox 
                          isSelected={isChecked}
                          onChange={() => handleToggleAirline(airline)}
                        />
                      </div>
                    );
                  })}
                  {availableAirlines.length === 0 && (
                    <Typography type="body" className="text-sm text-outline">No airlines found.</Typography>
                  )}
                </div>
              </div>

              {/* Sort By Section */}
              <div className="pt-4 mt-4 border-t border-outline-variant/20">
                <span className="text-xs font-bold uppercase tracking-wider text-outline block mb-2.5">
                  Sort By
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as FilterState['sortBy'])}
                  className="w-full bg-background border border-outline-variant/40 rounded-lg p-2.5 text-sm font-medium text-foreground focus:outline-none focus:border-primary transition-colors cursor-pointer"
                >
                  <option value="none">Default Order</option>
                  <option value="price-asc">Price: Lowest first</option>
                  <option value="departure-asc">Departure: Earliest first</option>
                  <option value="duration-asc">Duration: Shortest first</option>
                </select>
              </div>

              {/* Reset button if filters applied */}
              {activeFiltersCount > 0 && (
                <Button
                  variant="outline"
                  className="w-full mt-4 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 border-outline-variant text-outline hover:text-foreground"
                  onPress={handleResetFilters}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Filters
                </Button>
              )}
            </Card>
          </div>
          
          {/* Main Content - Flight Cards */}
          <div className="flex-1 w-full flex flex-col gap-4">
            
            {/* Loading State */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-24 bg-surface rounded-xl border border-outline-variant/30 shadow-xs">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                <Typography type="body" className="text-outline font-medium">Searching available flights...</Typography>
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div className="flex flex-col items-center justify-center py-16 bg-surface rounded-xl border border-danger/30 text-center px-4">
                <p className="text-lg font-bold text-danger mb-1">Failed to load flights</p>
                <p className="text-sm text-outline max-w-md mb-4">{error}</p>
                <Button
                  variant="primary"
                  className="rounded-md bg-primary text-on-primary font-bold text-sm"
                  onPress={() => setIsFiltersDrawerOpen(true)}
                >
                  Edit Search Parameters
                </Button>
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && displayedFlights.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 bg-surface rounded-xl border border-outline-variant/30 text-center px-4">
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-4">
                  <PlaneTakeoff className="w-8 h-8" />
                </div>
                <Typography type="h3" className="text-xl font-bold text-foreground mb-1">
                  No flights found
                </Typography>
                <p className="text-sm text-outline max-w-md mb-6">
                  {selectedAirlines.length > 0 
                    ? 'No flights match your selected airline filters. Try resetting the filters or modifying your search dates.'
                    : 'There are no operational flights scheduled for this route on the selected date.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {selectedAirlines.length > 0 && (
                    <Button
                      variant="outline"
                      className="rounded-md border-outline-variant font-semibold text-sm"
                      onPress={handleResetFilters}
                    >
                      Clear Airline Filter
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    className="rounded-md bg-primary text-on-primary font-bold text-sm px-6"
                    onPress={() => setIsFiltersDrawerOpen(true)}
                  >
                    Modify Route or Date
                  </Button>
                </div>
              </div>
            )}

            {/* Flight Results List */}
            {!loading && !error && displayedFlights.map((item) => (
              <FlightsDisplayCard key={item.id} data={item} />
            ))}
          </div>
        </div>
      </main>

      {/* Edit Filters Slide-out Drawer */}
      <EditFiltersDrawer
        isOpen={isFiltersDrawerOpen}
        onClose={() => setIsFiltersDrawerOpen(false)}
        initialFilters={{
          departureAirportId,
          arrivalAirportId,
          date,
          passengers,
          selectedAirlines,
          sortBy
        }}
        availableAirlines={availableAirlines}
        onApply={handleApplyDrawerFilters}
        onReset={handleResetFilters}
      />
    </div>
  );
};

export default SearchFlights;
