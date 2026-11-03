import { Button, Card, IconSearch, Label, Typography, type DateValue } from '@heroui/react';
import React, { useState, useMemo } from 'react'
import toast from 'react-hot-toast';
import type { SearchFlightsParams } from '../types';
import { CustomDatePicker } from '../components/ui/CustomDatePicker';
import homeBackground from '../assets/home_background.jpg';
import AppNavbar from '../components/layout/AppNavbar';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../routing/constants';
import { useListAirports } from '../features/flights/hooks/useListAirports';
import { SearchableAirportDropdown } from '../components/ui/SearchableAirportDropdown';
import { DestinationsSection } from '../components/home/DestinationsSection';
import { AdvantageSection } from '../components/home/AdvantageSection';
import { Footer } from '../components/layout/Footer';
import { ArrowRightLeft, Zap } from 'lucide-react';
import { getLocalTimeZone, today } from '@internationalized/date';

const Home: React.FC = () => {
  const initialTodayDate = useMemo(() => today(getLocalTimeZone()), []);
  const initialTodayStr = useMemo(() => initialTodayDate.toString(), [initialTodayDate]);

  const [value, setValue] = useState<DateValue | null>(initialTodayDate);
  const [searchFields, setSearchFields] = useState<SearchFlightsParams>({
    departureAirportId: undefined,
    arrivalAirportId: undefined,
    date: initialTodayStr
  });
  const [passengers, setPassengers] = useState(1);

  const navigate = useNavigate();

  const onSearch = async () => {
    if (!searchFields.departureAirportId || !searchFields.arrivalAirportId || !searchFields.date) {
      toast.error('Please select an origin, destination, and date to search flights.');
      return;
    }

    if (searchFields.departureAirportId === searchFields.arrivalAirportId) {
      toast.error('Origin and destination cannot be the same airport.');
      return;
    }

    const params = new URLSearchParams({
      origin: searchFields.departureAirportId?.toString() ?? "1",
      destination: searchFields.arrivalAirportId?.toString() ?? "2",
      date: searchFields.date ?? new Date().toISOString().split('T')[0],
      passengers: passengers.toString()
    });

    navigate({
      pathname: ROUTES.SEARCH_FLIGHTS, search: `?${params.toString()}`
    })
  }



  const handleOnChange = (value: string, field: keyof SearchFlightsParams) => {
    if (field == 'date') {
      setSearchFields({ ...searchFields, [field]: value });
    }
    else {
      if (!value) {
        setSearchFields({ ...searchFields, [field]: undefined });
        return;
      }
      const numValue: number = Number.parseInt(value);
      setSearchFields({ ...searchFields, [field]: numValue });
    }
  }

  const { airports, loading: airportsLoading } = useListAirports();

  const handleSwapAirports = () => {
    if (!searchFields.departureAirportId && !searchFields.arrivalAirportId) return;
    setSearchFields({
      ...searchFields,
      departureAirportId: searchFields.arrivalAirportId,
      arrivalAirportId: searchFields.departureAirportId
    });
    toast.success('Origin and destination swapped');
  };

  const popularRoutes = [
    { label: 'DEL ⇄ BOM', originCode: 'DEL', destCode: 'BOM', originName: 'Delhi', destName: 'Mumbai' },
    { label: 'BLR ⇄ BOM', originCode: 'BLR', destCode: 'BOM', originName: 'Bengaluru', destName: 'Mumbai' },
    { label: 'DEL ⇄ BLR', originCode: 'DEL', destCode: 'BLR', originName: 'Delhi', destName: 'Bengaluru' },
    { label: 'BOM ⇄ GOI', originCode: 'BOM', destCode: 'GOI', originName: 'Mumbai', destName: 'Goa' },
    { label: 'PNQ ⇄ BLR', originCode: 'PNQ', destCode: 'BLR', originName: 'Pune', destName: 'Bengaluru' },
    { label: 'CCU ⇄ DEL', originCode: 'CCU', destCode: 'DEL', originName: 'Kolkata', destName: 'Delhi' },
  ];

  // Only show route pills for airports that are active and registered in the system
  const availablePopularRoutes = useMemo(() => {
    if (!airports || airports.length === 0) return popularRoutes;
    return popularRoutes.filter(route => 
      airports.some((a: any) => a.iataCode === route.originCode) &&
      airports.some((a: any) => a.iataCode === route.destCode)
    );
  }, [airports]);

  const handleSelectPopularRoute = (originCode: string, destCode: string) => {
    if (airportsLoading) {
      toast('Loading airport registry...', { icon: '⏳' });
      return;
    }

    const origin = airports.find((a: any) => a.iataCode === originCode);
    const dest = airports.find((a: any) => a.iataCode === destCode);

    if (origin && dest) {
      setSearchFields(prev => ({
        ...prev,
        departureAirportId: origin.id,
        arrivalAirportId: dest.id,
        date: prev.date || initialTodayStr
      }));
      toast.success(`Selected ${origin.city?.name || origin.name} to ${dest.city?.name || dest.name}`);
    } else {
      const missing = !origin && !dest 
        ? `${originCode} and ${destCode}` 
        : !origin 
          ? originCode 
          : destCode;
      toast.error(`Airport ${missing} not found in registered routes`);
    }
  };

  // Filter out the selected origin from the destination list and vice versa
  const availableOriginAirports = airports.filter((a: any) => a.id !== searchFields.arrivalAirportId);
  const availableDestinationAirports = airports.filter((a: any) => a.id !== searchFields.departureAirportId);

  return (
    <div>
      <AppNavbar></AppNavbar>
      <section className="relative w-full min-h-[720px] md:min-h-[819px] flex items-start justify-center px-4 sm:px-margin-mobile md:px-margin-desktop pt-16 sm:pt-24 md:pt-32 pb-20 md:pb-32">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="w-full h-full bg-cover bg-center absolute inset-0" style={{
            backgroundImage: `url(${homeBackground})`
          }} />
          <div className="absolute inset-0 bg-gradient-to-b from-scrim/25 via-background/60 to-background dark:from-scrim/80 dark:via-background/90 dark:to-background"></div>
        </div>
        <div className="relative z-10 w-full max-w-container-max mx-auto flex flex-col items-center">
          <div className="text-center mb-stack-lg">
            <Typography className='text-center' type="h1">Elevate Your Journey</Typography>
            <Typography className='text-center' color='default' type='body'>Experience seamless, premium aviation booking designed for the discerning traveler.</Typography>
          </div>
          <Card className='w-full p-4 sm:p-6 md:p-8 lg:p-10 rounded-2xl bg-surface/95 backdrop-blur-md border border-outline-variant/40 shadow-xl' variant="secondary">
            <div className='flex flex-col gap-4 items-center md:flex-row md:justify-evenly md:items-end'>
              <SearchableAirportDropdown
                label="ORIGIN"
                placeholder="Select origin airport"
                airports={availableOriginAirports}
                selectedId={searchFields.departureAirportId}
                onSelect={(id) => handleOnChange(id?.toString() ?? '', 'departureAirportId')}
              />

              <div className="flex items-center justify-center -my-2 md:my-0 md:-mx-2 mb-2 md:mb-1 z-10 shrink-0">
                <button
                  type="button"
                  onClick={handleSwapAirports}
                  title="Swap origin and destination"
                  className="w-10 h-10 rounded-full bg-surface border border-outline-variant/60 shadow-md hover:border-primary hover:text-primary text-outline flex items-center justify-center transition-all duration-300 hover:rotate-180 cursor-pointer group"
                >
                  <ArrowRightLeft className="w-4 h-4 rotate-90 md:rotate-0 group-hover:scale-110 transition-transform" />
                </button>
              </div>

              <SearchableAirportDropdown
                label="DESTINATION"
                placeholder="Select destination airport"
                airports={availableDestinationAirports}
                selectedId={searchFields.arrivalAirportId}
                onSelect={(id) => handleOnChange(id?.toString() ?? '', 'arrivalAirportId')}
              />
              <div className="flex flex-col gap-1 flex-1 w-full md:w-auto">
                <Label htmlFor="date" className='text-lg font-bold'>DATE</Label>
                <CustomDatePicker value={value} onChange={(value) => {
                  handleOnChange(value?.toString() ?? '', 'date');
                  setValue(value);
                }} />

              </div>
              <div className="flex flex-col gap-1 flex-1 w-full md:w-auto md:max-w-[130px]">
                <Label className='text-lg font-bold text-on-surface'>PASSENGERS</Label>
                <div className="h-14 flex items-center justify-between bg-surface-variant border border-outline-variant/50 rounded-md shadow-sm w-full px-2">
                  <button 
                    onClick={() => setPassengers(p => Math.max(1, p - 1))}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-outline-variant/50 text-foreground font-bold transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-lg font-bold text-foreground">{passengers}</span>
                  <button 
                    onClick={() => setPassengers(p => Math.min(9, p + 1))}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-outline-variant/50 text-foreground font-bold transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="flex flex-col flex-1 justify-end w-full md:w-auto md:min-w-[140px]">
                <Button className="h-14 text-lg font-bold w-full bg-primary text-on-primary rounded-md" onPress={onSearch}>
                  <IconSearch /> Search
                </Button>
              </div>

            </div>
          </Card>

          {/* Quick Route Fast-Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5 mr-1">
              <Zap className="w-3.5 h-3.5 text-primary" /> Popular Routes:
            </span>
            {availablePopularRoutes.map((route) => (
              <button
                key={route.label}
                type="button"
                onClick={() => handleSelectPopularRoute(route.originCode, route.destCode)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-surface/90 hover:bg-surface border border-outline-variant/40 hover:border-primary/50 text-foreground transition-all cursor-pointer shadow-xs hover:scale-105 flex items-center gap-1.5"
              >
                <span>{route.originCode}</span>
                <span className="text-primary font-mono font-bold">⇄</span>
                <span>{route.destCode}</span>
                <span className="text-[10px] text-outline font-normal hidden sm:inline">({route.originName} - {route.destName})</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <DestinationsSection />
      <AdvantageSection />
      <Footer />
    </div>
  )
}

export default Home
