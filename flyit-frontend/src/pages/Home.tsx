import { Button, Card, IconSearch, Label, Typography, type DateValue } from '@heroui/react';
import React, { useState } from 'react'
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

const Home: React.FC = () => {
  const [value, setValue] = useState<DateValue | null>(null);
  const [searchFields, setSearchFields] = useState<SearchFlightsParams>({
    departureAirportId: undefined,
    arrivalAirportId: undefined,
    date: undefined
  });
  const [passengers, setPassengers] = useState(1);

  const navigate = useNavigate();

  const onSearch = async () => {
    if (!searchFields.departureAirportId || !searchFields.arrivalAirportId || !searchFields.date) {
      toast.error('Please select an origin, destination, and date to search flights.');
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

  const { airports } = useListAirports();

  // Filter out the selected origin from the destination list and vice versa
  const availableOriginAirports = airports.filter((a: any) => a.id !== searchFields.arrivalAirportId);
  const availableDestinationAirports = airports.filter((a: any) => a.id !== searchFields.departureAirportId);

  return (
    <div>
      <AppNavbar></AppNavbar>
      <section className="relative w-full min-h-[819px] flex items-start justify-center px-margin-mobile md:px-margin-desktop pt-32 pb-32">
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
          <Card className='w-full p-10 rounded-md bg-surface/95 border border-outline-variant/40' variant="secondary">
            <div className='flex flex-col gap-4 items-center md:flex-row md:justify-evenly md:items-end'>
              <SearchableAirportDropdown
                label="ORIGIN"
                placeholder="Select origin airport"
                airports={availableOriginAirports}
                selectedId={searchFields.departureAirportId}
                onSelect={(id) => handleOnChange(id?.toString() ?? '', 'departureAirportId')}
              />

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
              <div className="flex flex-col gap-1 flex-1 w-full md:w-auto max-w-[120px]">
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
              <div className="flex flex-col flex-1 justify-end w-full md:w-auto">
                <Button className="h-14 text-lg font-bold w-full bg-primary text-on-primary rounded-md" onPress={onSearch}>
                  <IconSearch /> Search
                </Button>
              </div>

            </div>
          </Card>
        </div>
      </section>

      <DestinationsSection />
      <AdvantageSection />
      <Footer />
    </div>
  )
}

export default Home
