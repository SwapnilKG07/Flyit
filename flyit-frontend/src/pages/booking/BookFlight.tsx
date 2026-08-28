import React, { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import type { FlightSeatResponse } from '../../types';
import AppNavbar from '../../components/layout/AppNavbar';
import { useGetFlightInstanceById, useGetSeatMap } from '../../features/booking/hooks/useBookingOperations';
import BookingSummarySidebar from '../../features/booking/components/BookingSummarySidebar';
import CabinSelection from '../../features/booking/components/CabinSelection';
import SeatSelection from '../../features/booking/components/SeatSelection';


const BookFlight: React.FC = () => {
     const { flightInstanceId } = useParams();
     const [searchParams] = useSearchParams();
     const passengers = parseInt(searchParams.get('passengers') || '1');
     const numberedFlightInstanceId = Number.parseInt(flightInstanceId ?? '')
     
     const [selectedCabin, setSelectedCabin] = useState<"ECONOMY" | "BUSINESS" | "FIRST" | null>(null);
     const [selectedSeats, setSelectedSeats] = useState<FlightSeatResponse[]>([]);

     const { instance, loading, error, refetch } = useGetFlightInstanceById(numberedFlightInstanceId);
     const { seatMap, loading: loadingSeats, refetch: refetchSeats, error: seatsError } = useGetSeatMap(numberedFlightInstanceId); 

     const handleSelectSeat = (seat: FlightSeatResponse) => {
          // If already selected, remove it
          if (selectedSeats.find(s => s.id === seat.id)) {
               setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
               return;
          }

          // If they reached the max passenger count
          if (selectedSeats.length >= passengers) {
               toast.error(`You can only select ${passengers} seat(s).`);
               return;
          }

          // Otherwise add it
          setSelectedSeats([...selectedSeats, seat]);
     };

     if (!instance) return <>No flight found</>;

     return (
          <div className="min-h-screen bg-background pb-24">
               <AppNavbar />
               <div className='flex flex-col lg:flex-row gap-8 px-4 md:px-margin-desktop w-full pt-12'>
                    {/* two sections on phone screen it should not be stickey innstead should be at last*/}
                    {/* left */}
                    <div className="flex-1 min-w-0">
                         <CabinSelection 
                              firstClassPrice={instance?.firstClassPrice} 
                              selectedCabin={selectedCabin} 
                              businessPrice={instance?.businessPrice} 
                              economyPrice={instance?.economyPrice} 
                              onSelectCabin={(c, price) => setSelectedCabin(c)} 
                         />
                         <SeatSelection seats={seatMap ?? []} selectedCabin={selectedCabin} onSelectSeat={handleSelectSeat} selectedSeats={selectedSeats} />
                    </div>
                    <div className="w-full lg:w-[380px] shrink-0">
                         <BookingSummarySidebar 
                              flightInstance={instance} 
                              currentTotal={
                                   selectedSeats.length * (
                                        selectedCabin === 'FIRST' ? (instance?.firstClassPrice || 0) :
                                        selectedCabin === 'BUSINESS' ? (instance?.businessPrice || 0) :
                                        (instance?.economyPrice || 0)
                                   )
                              } 
                              passengerCount={`${selectedSeats.length} / ${passengers} Seats`} 
                         />
                    </div>
               </div>
          </div >
     );
};

export default BookFlight;