import React, { useState, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Luggage } from 'lucide-react';
import type { FlightSeatResponse, PassengerRequest } from '../../types';
import AppNavbar from '../../components/layout/AppNavbar';
import { useGetFlightInstanceById, useGetSeatMap } from '../../features/booking/hooks/useBookingOperations';
import BookingSummarySidebar from '../../features/booking/components/BookingSummarySidebar';
import CabinSelection from '../../features/booking/components/CabinSelection';
import SeatSelection from '../../features/booking/components/SeatSelection';
import PassengerDetails from '../../features/booking/components/PassengerDetails';
import BaggageSelection, {
     type AncillarySelectionState,
     calculateAncillaryTotal,
     ANCILLARY_PRICES,
} from '../../features/booking/components/BaggageSelection';
import FlightsDisplayCard from '../../features/flights/components/FlightsDisplayCard';
import PaymentMethodSection, { type PaymentMethodType } from '../../features/booking/components/PaymentMethodSection';
import { useAuth } from '../../context/AuthContext';
import { bookingApi } from '../../api/bookingApi';
import { SeatHoldTimer } from '../../features/booking/components/SeatHoldTimer';
import { getFlightPricing } from '../../utils/pricingUtils';

const BookFlight: React.FC = () => {
     const { flightInstanceId } = useParams();
     const [searchParams] = useSearchParams();
     const navigate = useNavigate();
     const { isAuthenticated, user } = useAuth();
     const passengers = Math.max(1, parseInt(searchParams.get('passengers') || '1') || 1);
     const numberedFlightInstanceId = Number.parseInt(flightInstanceId ?? '');

     const [selectedCabin, setSelectedCabin] = useState<"ECONOMY" | "BUSINESS" | "FIRST" | null>(null);
     const [activePassengerIndex, setActivePassengerIndex] = useState<number>(0);
     
     // 1 = Cabin, 2 = Passengers, 3 = Seats, 4 = Baggage & Extras, 5 = Review & Pay, 6 = Success
     const [currentStep, setCurrentStep] = useState<number>(1);

     const [passengersData, setPassengersData] = useState<PassengerRequest[]>(Array.from({ length: passengers }).map(() => ({
          firstName: '', lastName: '', gender: 'MALE', documentNumber: '', age: '' as any, seatId: 0
     })));

     const [ancillaries, setAncillaries] = useState<AncillarySelectionState>({
          extraCabinBagCount: 0,
          checkedBag20kgCount: 0,
          checkedBag32kgCount: 0,
          mealCount: 0,
          priorityBoardingCount: 0,
     });

     const { instance, loading, error } = useGetFlightInstanceById(numberedFlightInstanceId);
     const { seatMap, loading: loadingSeats } = useGetSeatMap(numberedFlightInstanceId);

     const handlePassengerChange = (index: number, field: keyof PassengerRequest, value: string) => {
          const updated = [...passengersData];
          updated[index] = { ...updated[index], [field]: value };
          setPassengersData(updated);
     };

     // Dynamically derive selected seats from passengersData
     const selectedSeats = useMemo(() => {
          if (!seatMap) return [];
          return passengersData
               .map(p => seatMap.find(s => s.id === p.seatId))
               .filter((s): s is FlightSeatResponse => Boolean(s));
     }, [passengersData, seatMap]);

     const handleAssignSeatToPassenger = (passengerIndex: number, seat: FlightSeatResponse) => {
          const updated = [...passengersData];

          // If this seat was already assigned to another passenger in this booking, clear that passenger's seat
          updated.forEach((p, idx) => {
               if (idx !== passengerIndex && p.seatId === seat.id) {
                    updated[idx] = { ...p, seatId: 0, seatCode: undefined };
               }
          });

          updated[passengerIndex] = {
               ...updated[passengerIndex],
               seatId: seat.id,
               seatCode: seat.seatCode
          };
          setPassengersData(updated);

          // Auto-advance to next unassigned passenger if any
          const nextUnassignedIndex = updated.findIndex((p, idx) => idx !== passengerIndex && (!p.seatId || p.seatId <= 0));
          if (nextUnassignedIndex !== -1) {
               setActivePassengerIndex(nextUnassignedIndex);
          }
     };

     const handleRemoveSeatFromPassenger = (passengerIndex: number) => {
          const updated = [...passengersData];
          updated[passengerIndex] = {
               ...updated[passengerIndex],
               seatId: 0,
               seatCode: undefined
          };
          setPassengersData(updated);
     };

     const isCurrentStepCompleted = (): boolean => {
          if (currentStep === 1) return !!selectedCabin;
          if (currentStep === 2) {
               // All passengers must have first name, last name, and age filled out
               return passengersData.every(p => 
                    p.firstName.trim() !== '' && 
                    p.lastName.trim() !== '' &&
                    p.age !== undefined && p.age !== '' && Number(p.age) > 0 &&
                    !!p.gender
               );
          }
          if (currentStep === 3) {
               return passengersData.length > 0 && passengersData.every(p => p.seatId && p.seatId > 0);
          }
          if (currentStep === 4) return true; // Baggage selection is optional (free items included by default)
          if (currentStep === 5) return true; // Review & Pay is always complete
          return false;
     };
     
     const [bookingResult, setBookingResult] = useState<any>(null);
     const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('RAZORPAY');
     const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
     const [isHolding, setIsHolding] = useState<boolean>(false);
     const [holdExpiresAt, setHoldExpiresAt] = useState<number | null>(null);

     const handleRefreshHold = async () => {
          if (!selectedSeats.length) return;
          setIsHolding(true);
          try {
               for (const seat of selectedSeats) {
                    await bookingApi.holdSeat(numberedFlightInstanceId, seat.id);
               }
               setHoldExpiresAt(Date.now() + 10 * 60 * 1000);
               toast.success("Seat hold renewed for 10 minutes!");
          } catch (err: any) {
               toast.error(err?.response?.data?.message || "Failed to renew seat hold.");
          } finally {
               setIsHolding(false);
          }
     };

     const handleHoldExpired = () => {
          toast.error("Your 10-minute seat hold has expired. Please extend your hold or re-select seats.", {
               duration: 6000
          });
     };

     const pricing = getFlightPricing(instance);
     const flightFare = selectedCabin ? passengers * (
          selectedCabin === 'FIRST' ? pricing.firstClassPrice :
          selectedCabin === 'BUSINESS' ? pricing.businessPrice :
          pricing.economyPrice
     ) : 0;
     const ancillaryTotal = calculateAncillaryTotal(ancillaries);
     const currentTotal = flightFare + ancillaryTotal;

     const handleNextStep = async (stepNo: number) => {
          if (stepNo <= 2) {
               if (holdExpiresAt && selectedSeats.length > 0) {
                    selectedSeats.forEach(s => {
                         bookingApi.releaseSeatHold(numberedFlightInstanceId, s.id).catch(() => {});
                    });
                    setHoldExpiresAt(null);
               }
               if (stepNo === 1) {
                    // Clear seats whenever navigating back to class selection
                    setPassengersData(prev => prev.map(p => ({ ...p, seatId: 0, seatCode: undefined })));
               }
          }

          // Transitioning from Seat Selection (Step 3) to Baggage Selection (Step 4): Lock seats in Redis!
          if (currentStep === 3 && stepNo === 4) {
               if (!isAuthenticated) {
                    toast.error("Please sign in to reserve and lock your seats.");
                    const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
                    navigate(`/login?redirect=${returnUrl}`);
                    return;
               }

               setIsHolding(true);
               try {
                    for (const seat of selectedSeats) {
                         await bookingApi.holdSeat(numberedFlightInstanceId, seat.id);
                    }
                    setHoldExpiresAt(Date.now() + 10 * 60 * 1000);
                    toast.success("Seats reserved! You have 10 minutes to complete checkout.");
               } catch (err: any) {
                    toast.error(err?.response?.data?.message || "Selected seat is already held by another user. Please choose another seat.");
                    return;
               } finally {
                    setIsHolding(false);
               }
          }

          // Step 6: Confirmation Submission
          if (stepNo === 6) {
               if (!isAuthenticated) {
                    toast.error("Please log in to confirm your booking.");
                    const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
                    navigate(`/login?redirect=${returnUrl}`);
                    return;
               }

               if (!selectedCabin || selectedSeats.length !== passengers) {
                    toast.error("Please complete seat and cabin selection before confirming.");
                    setCurrentStep(1);
                    return;
               }

               const basePayload = {
                    flightInstanceId: numberedFlightInstanceId,
                    seatClass: selectedCabin!,
                    ancillaryPrice: ancillaryTotal,
                    passengers: passengersData.map((p) => ({
                         firstName: p.firstName.trim(),
                         lastName: p.lastName.trim(),
                         gender: p.gender,
                         age: Number(p.age),
                         documentNumber: p.documentNumber ? p.documentNumber.trim() : undefined,
                         seatId: p.seatId!,
                         seatCode: p.seatCode
                    }))
               };

               setIsSubmitting(true);

               if (paymentMethod === 'RAZORPAY') {
                    try {
                         if (!(window as any).Razorpay) {
                              toast.error("Razorpay SDK failed to load. Check your connection or use Sandbox mode.");
                              setIsSubmitting(false);
                              return;
                         }

                         const order = await bookingApi.createPaymentOrder({
                              flightInstanceId: numberedFlightInstanceId,
                              seatClass: selectedCabin!,
                              passengerCount: passengers,
                              ancillaryPrice: ancillaryTotal,
                         });

                         const rzp = new (window as any).Razorpay({
                              key: order.keyId,
                              amount: order.amountInPaise,
                              currency: order.currency,
                              name: 'Flyit Airlines',
                              description: `${instance?.flightNumber || 'Flight'} • ${selectedCabin}`,
                              order_id: order.orderId,
                              prefill: {
                                   name: user?.user?.fullName || `${passengersData[0]?.firstName || ''} ${passengersData[0]?.lastName || ''}`.trim(),
                                   email: user?.user?.email || '',
                              },
                              handler: async (response: {
                                   razorpay_order_id: string;
                                   razorpay_payment_id: string;
                                   razorpay_signature: string;
                              }) => {
                                   try {
                                        const res = await bookingApi.confirmBooking({
                                             ...basePayload,
                                             paymentMethod: 'RAZORPAY',
                                             razorpayOrderId: response.razorpay_order_id,
                                             razorpayPaymentId: response.razorpay_payment_id,
                                             razorpaySignature: response.razorpay_signature,
                                        });
                                        setBookingResult(res);
                                        setHoldExpiresAt(null);
                                        toast.success("Payment Verified & Booking Confirmed!");
                                        setCurrentStep(6);
                                   } catch (e: any) {
                                        toast.error(e?.response?.data?.message || "Payment verification or seat lock failed.");
                                   } finally {
                                        setIsSubmitting(false);
                                   }
                              },
                              modal: {
                                   ondismiss: () => {
                                        setIsSubmitting(false);
                                        toast.error("Payment cancelled");
                                   },
                              },
                              theme: { color: '#0b66fe' },
                         });

                         rzp.on('payment.failed', (resp: any) => {
                              setIsSubmitting(false);
                              toast.error(resp?.error?.description || "Payment failed in Razorpay.");
                         });

                         rzp.open();
                    } catch (e: any) {
                         toast.error(e?.response?.data?.message || "Failed to initiate Razorpay checkout.");
                         setIsSubmitting(false);
                    }
                    return;
               }

               // Sandbox / fallback submit
               try {
                    const clientTxnId = `TXN-${paymentMethod}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
                    const res = await bookingApi.confirmBooking({
                         ...basePayload,
                         paymentMethod,
                         paymentTransactionId: clientTxnId,
                    });
                    setBookingResult(res);
                    setHoldExpiresAt(null);
                    toast.success("Booking Confirmed Successfully!");
                    setCurrentStep(6);
               } catch (e: any) {
                    toast.error(e?.response?.data?.message || "Failed to confirm booking.");
               } finally {
                    setIsSubmitting(false);
               }
               return;
          }
          if (stepNo > currentStep && !isCurrentStepCompleted()) {
               return;
          }
          setCurrentStep(stepNo);
     };

     if (loading) {
          return (
               <div className="min-h-screen bg-background">
                    <AppNavbar />
                    <div className="flex flex-col items-center justify-center py-32 text-center">
                         <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                         <p className="text-outline text-base font-medium">Loading flight details...</p>
                    </div>
               </div>
          );
     }

     if (!instance || error) {
          return (
               <div className="min-h-screen bg-background">
                    <AppNavbar />
                    <div className="flex flex-col items-center justify-center py-32 text-center px-4">
                         <div className="w-16 h-16 bg-danger/10 text-danger rounded-2xl flex items-center justify-center mb-4">
                              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                         </div>
                         <h1 className="text-2xl font-bold text-foreground mb-2">Flight Not Found</h1>
                         <p className="text-outline max-w-md mb-6">The flight you are trying to book could not be found.</p>
                         <a href="/search-flights" className="bg-primary text-on-primary px-6 py-2.5 rounded-md font-bold text-sm hover:opacity-90 transition-opacity">
                              Back to Search
                         </a>
                    </div>
               </div>
          );
     }

     const isPastFlight = Boolean(instance.departureDateTime && new Date(instance.departureDateTime).getTime() <= Date.now());
     if (isPastFlight) {
          return (
               <div className="min-h-screen bg-background">
                    <AppNavbar />
                    <div className="flex flex-col items-center justify-center py-32 text-center px-4">
                         <div className="w-16 h-16 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mb-4">
                              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                         </div>
                         <h1 className="text-2xl font-bold text-foreground mb-2">Flight Already Departed</h1>
                         <p className="text-outline max-w-md mb-6">
                              This flight departed on {new Date(instance.departureDateTime).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })} and is closed for passenger bookings.
                         </p>
                         <a href="/search-flights" className="bg-primary text-on-primary px-6 py-2.5 rounded-md font-bold text-sm hover:opacity-90 transition-opacity">
                              Search Upcoming Flights
                         </a>
                    </div>
               </div>
          );
     }

     return (
          <div className="min-h-screen bg-background pb-24 print:pb-0 print:bg-white">
               <AppNavbar />
               <div className='flex flex-col lg:flex-row gap-6 lg:gap-8 w-full px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4'>
                    {/* Left content area */}
                    <div className="flex-1 min-w-0">
                         {
                              currentStep === 1 && (
                                   <CabinSelection
                                        economyPrice={pricing.economyPrice}
                                        businessPrice={pricing.businessPrice}
                                        firstClassPrice={pricing.firstClassPrice}
                                        baseEconomyPrice={pricing.baseEconomyPrice}
                                        baseBusinessPrice={pricing.baseBusinessPrice}
                                        baseFirstClassPrice={pricing.baseFirstClassPrice}
                                        isSurgeActive={pricing.isSurgeActive}
                                        surgeReason={pricing.surgeReason}
                                        selectedCabin={selectedCabin}
                                        onSelectCabin={(c) => {
                                             setPassengersData(prev => prev.map(p => ({ ...p, seatId: 0, seatCode: undefined })));
                                             setSelectedCabin(c);
                                        }}
                                   />
                              )
                         }
                         {
                              currentStep === 2 && (
                                   <PassengerDetails 
                                        passengers={passengersData} 
                                        onPassengerChange={handlePassengerChange} 
                                   />
                              )
                         }
                         {
                              currentStep === 3 && (
                                   <SeatSelection 
                                        flightInstanceId={numberedFlightInstanceId}
                                        isLoading={loadingSeats} 
                                        seats={seatMap ?? []} 
                                        selectedCabin={selectedCabin} 
                                        passengers={passengersData}
                                        activePassengerIndex={activePassengerIndex}
                                        onSetActivePassengerIndex={setActivePassengerIndex}
                                        onAssignSeatToPassenger={handleAssignSeatToPassenger}
                                        onRemoveSeatFromPassenger={handleRemoveSeatFromPassenger}
                                   />
                              )
                         }
                         {
                              currentStep === 4 && (
                                   <BaggageSelection
                                        passengerCount={passengers}
                                        selectedCabin={selectedCabin}
                                        ancillaries={ancillaries}
                                        onChange={setAncillaries}
                                   />
                              )
                         }
                         {
                              currentStep === 5 && (
                                   <div className="flex flex-col gap-6 w-full">
                                        <div>
                                             <h1 className="text-3xl font-bold">Review Your Trip</h1>
                                             <p className="text-outline">Please review your passenger details, seat assignments, and baggage selection before confirming.</p>
                                        </div>

                                        {holdExpiresAt && (
                                             <SeatHoldTimer
                                                  expiresAt={holdExpiresAt}
                                                  seatCodes={selectedSeats.map(s => s.seatCode)}
                                                  onExpire={handleHoldExpired}
                                                  onRefreshHold={handleRefreshHold}
                                                  isRefreshing={isHolding}
                                             />
                                        )}

                                        {!isAuthenticated && (
                                             <div className="bg-primary/10 border border-primary/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                                  <div>
                                                       <p className="text-sm font-bold text-foreground">Sign in to save this booking</p>
                                                       <p className="text-xs text-outline">You are booking as a guest. Please log in so this reservation is linked to your account.</p>
                                                  </div>
                                                  <button
                                                       type="button"
                                                       onClick={() => {
                                                            const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
                                                            navigate(`/login?redirect=${returnUrl}`);
                                                       }}
                                                       className="px-4 py-2 bg-primary text-on-primary text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
                                                  >
                                                       Log In Now
                                                  </button>
                                             </div>
                                        )}

                                        {/* Flight Details Card */}
                                        <FlightsDisplayCard data={instance} hideBookingAction={true} />

                                        {/* Passenger Details Cards with Explicit Seat Assignments */}
                                        <div className="flex flex-col gap-4">
                                             {passengersData.map((p, i) => (
                                                  <div key={i} className="flex flex-col p-6 bg-surface border border-outline-variant/30 rounded-xl shadow-sm">
                                                       <div className="flex items-center gap-2 mb-4 font-bold text-primary">
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                                                            Passenger {i + 1}
                                                       </div>
                                                       <div className="flex justify-between items-end w-full">
                                                            <div>
                                                                 <p className="font-bold text-lg">{p.firstName} {p.lastName}</p>
                                                                 <p className="text-sm text-outline mt-1">{p.gender} • {p.age} years old</p>
                                                                 {p.documentNumber && <p className="text-sm text-outline">ID: {p.documentNumber}</p>}
                                                            </div>
                                                            <div className="text-right">
                                                                 <p className="text-xs text-outline mb-1">Assigned Seat</p>
                                                                 <p className="font-bold text-primary text-2xl font-mono">{p.seatCode || 'Not Assigned'}</p>
                                                                 <p className="text-xs font-bold text-outline-variant uppercase bg-outline-variant/10 px-2 py-1 rounded-md mt-2 inline-block">
                                                                      {selectedCabin}
                                                                 </p>
                                                            </div>
                                                       </div>
                                                  </div>
                                             ))}
                                        </div>

                                        {/* Baggage & Extras Review Card */}
                                        <div className="flex flex-col p-6 bg-surface border border-outline-variant/30 rounded-xl shadow-sm">
                                             <div className="flex items-center justify-between mb-4">
                                                  <div className="flex items-center gap-2 font-bold text-primary">
                                                       <Luggage className="w-5 h-5" />
                                                       Baggage & In-Flight Extras
                                                  </div>
                                                  <button
                                                       type="button"
                                                       onClick={() => setCurrentStep(4)}
                                                       className="text-xs font-bold text-primary hover:underline cursor-pointer"
                                                  >
                                                       Edit Baggage →
                                                  </button>
                                             </div>
                                             <div className="flex flex-col gap-2.5 text-sm">
                                                  <div className="flex justify-between items-center text-outline">
                                                       <span>Personal Item (Under-seat)</span>
                                                       <span className="font-semibold text-emerald-600 dark:text-emerald-400">{passengers} Included (Free)</span>
                                                  </div>
                                                  <div className="flex justify-between items-center text-outline">
                                                       <span>Standard Overhead Cabin Bag (10kg)</span>
                                                       <span className="font-semibold text-emerald-600 dark:text-emerald-400">{passengers} Included (Free)</span>
                                                  </div>
                                                  {ancillaries.extraCabinBagCount > 0 && (
                                                       <div className="flex justify-between items-center">
                                                            <span className="text-foreground">{ancillaries.extraCabinBagCount}x Extra Cabin Bag (10kg)</span>
                                                            <span className="font-mono font-bold text-foreground">₹{(ancillaries.extraCabinBagCount * ANCILLARY_PRICES.EXTRA_CABIN_BAG).toLocaleString()}</span>
                                                       </div>
                                                  )}
                                                  {ancillaries.checkedBag20kgCount > 0 && (
                                                       <div className="flex justify-between items-center">
                                                            <span className="text-foreground">{ancillaries.checkedBag20kgCount}x Standard Checked Bag (20kg)</span>
                                                            <span className="font-mono font-bold text-foreground">₹{(ancillaries.checkedBag20kgCount * ANCILLARY_PRICES.CHECKED_BAG_20KG).toLocaleString()}</span>
                                                       </div>
                                                  )}
                                                  {ancillaries.checkedBag32kgCount > 0 && (
                                                       <div className="flex justify-between items-center">
                                                            <span className="text-foreground">{ancillaries.checkedBag32kgCount}x Heavy Checked Bag (32kg)</span>
                                                            <span className="font-mono font-bold text-foreground">₹{(ancillaries.checkedBag32kgCount * ANCILLARY_PRICES.CHECKED_BAG_32KG).toLocaleString()}</span>
                                                       </div>
                                                  )}
                                                  {ancillaries.mealCount > 0 && (
                                                       <div className="flex justify-between items-center">
                                                            <span className="text-foreground">{ancillaries.mealCount}x Gourmet Meal & Beverage</span>
                                                            <span className="font-mono font-bold text-foreground">₹{(ancillaries.mealCount * ANCILLARY_PRICES.MEAL).toLocaleString()}</span>
                                                       </div>
                                                  )}
                                                  {ancillaries.priorityBoardingCount > 0 && (
                                                       <div className="flex justify-between items-center">
                                                            <span className="text-foreground">{ancillaries.priorityBoardingCount}x Priority Boarding & Luggage</span>
                                                            <span className="font-mono font-bold text-foreground">₹{(ancillaries.priorityBoardingCount * ANCILLARY_PRICES.PRIORITY_BOARDING).toLocaleString()}</span>
                                                       </div>
                                                  )}
                                             </div>
                                        </div>

                                        {/* Payment Method Section */}
                                        <PaymentMethodSection
                                             totalAmount={currentTotal}
                                             selectedMethod={paymentMethod}
                                             onSelectMethod={setPaymentMethod}
                                        />
                                   </div>
                              )
                         }
                         {
                              currentStep === 6 && (
                                   <div className="flex flex-col items-center justify-center py-10 text-center print:py-0 w-full max-w-2xl mx-auto">
                                        <div className="w-16 h-16 bg-success/20 text-success rounded-2xl flex items-center justify-center mb-6 print:hidden">
                                             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                        </div>
                                        
                                        <h1 className="text-3xl font-bold mb-2 print:hidden text-foreground">Booking Confirmed!</h1>
                                        <p className="text-outline mb-8 print:hidden">Thank you for flying with Flyit. Your reservation has been booked.</p>

                                        <div className="w-full bg-surface border border-outline-variant/30 rounded-2xl p-6 mb-8 text-left shadow-sm print:shadow-none print:mb-0">
                                             <div className="flex justify-between items-center pb-4 border-b border-outline-variant/30 mb-4">
                                                  <div>
                                                       <p className="text-xs text-outline">Booking Reference (PNR)</p>
                                                       <p className="text-2xl font-bold text-primary font-mono">{bookingResult?.bookingReference || 'N/A'}</p>
                                                  </div>
                                                  <div className="text-right">
                                                       <p className="text-xs text-outline">Status</p>
                                                       <span className="inline-block px-3 py-1 bg-success/20 text-success rounded-full text-xs font-bold uppercase tracking-wider">
                                                            {bookingResult?.status || 'CONFIRMED'}
                                                       </span>
                                                  </div>
                                             </div>

                                             <div className="flex flex-col gap-3 py-2">
                                                  <div className="flex justify-between">
                                                       <span className="text-outline text-sm">Flight</span>
                                                       <span className="font-semibold text-sm">{instance.flightNumber} ({instance.airlineName})</span>
                                                  </div>
                                                  <div className="flex justify-between">
                                                       <span className="text-outline text-sm">Route</span>
                                                       <span className="font-semibold text-sm">{instance.departureAirport.iataCode} ➔ {instance.arrivalAirport.iataCode}</span>
                                                  </div>
                                                  <div className="flex justify-between">
                                                       <span className="text-outline text-sm">Cabin Class</span>
                                                       <span className="font-semibold text-sm">{selectedCabin}</span>
                                                  </div>
                                                  <div className="flex justify-between">
                                                       <span className="text-outline text-sm">Total Passengers</span>
                                                       <span className="font-semibold text-sm">{passengersData.length} Passenger{passengersData.length > 1 ? 's' : ''}</span>
                                                  </div>
                                                  <div className="flex justify-between">
                                                       <span className="text-outline text-sm">Seats Assigned</span>
                                                       <span className="font-semibold font-mono text-primary text-sm">{selectedSeats.map(s => s.seatCode).join(', ')}</span>
                                                  </div>
                                                  <div className="flex justify-between">
                                                       <span className="text-outline text-sm">Baggage Allowance</span>
                                                       <span className="font-semibold text-sm">
                                                            {passengers} Cabin Bags
                                                            {ancillaries.checkedBag20kgCount + ancillaries.checkedBag32kgCount > 0 
                                                                 ? ` + ${ancillaries.checkedBag20kgCount + ancillaries.checkedBag32kgCount} Checked Bags` 
                                                                 : ' (No Checked Bags)'}
                                                       </span>
                                                  </div>
                                                  <div className="flex justify-between pt-3 border-t border-outline-variant/30">
                                                       <span className="font-bold text-foreground">Total Fare Paid</span>
                                                       <span className="font-bold text-primary text-lg">₹ {currentTotal.toLocaleString('en-IN')}</span>
                                                  </div>
                                                  <div className="flex justify-between text-xs pt-1">
                                                       <span className="text-outline">Payment Method</span>
                                                       <span className="font-semibold text-foreground">
                                                            {paymentMethod === 'RAZORPAY' ? 'Razorpay (Verified)' : 'Sandbox 1-Click Pay'}
                                                       </span>
                                                  </div>
                                                  <div className="flex justify-between text-xs">
                                                       <span className="text-outline">Transaction ID</span>
                                                       <span className="font-mono font-bold text-primary">{bookingResult?.paymentTransactionId || 'TXN-CONFIRMED'}</span>
                                                  </div>
                                             </div>

                                             {/* Passenger Seat Mapping in Confirmation */}
                                             <div className="mt-4 pt-4 border-t border-outline-variant/30">
                                                  <p className="text-xs font-bold uppercase tracking-wider text-outline mb-2">Confirmed Passenger Seats</p>
                                                  <div className="flex flex-col gap-1.5">
                                                       {passengersData.map((p, idx) => (
                                                            <div key={idx} className="flex justify-between items-center text-xs bg-surface-variant/40 px-3 py-1.5 rounded-lg">
                                                                 <span className="font-medium text-foreground">{p.firstName} {p.lastName}</span>
                                                                 <span className="font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">Seat {p.seatCode}</span>
                                                            </div>
                                                       ))}
                                                  </div>
                                             </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row gap-4 w-full print:hidden">
                                             <button 
                                                  onClick={() => window.print()}
                                                  className="flex-1 bg-foreground text-background hover:bg-foreground/90 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                             >
                                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                                  Print / Download Receipt
                                             </button>
                                             <button 
                                                  onClick={() => navigate('/my-bookings')}
                                                  className="flex-1 bg-surface border border-outline-variant/40 hover:bg-surface-variant/50 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                             >
                                                  Go to My Bookings
                                             </button>
                                        </div>

                                        <div className="flex items-center gap-4 mt-6 print:hidden">
                                             <a href="/my-bookings" className="text-primary hover:underline text-sm font-bold">
                                                  View in My Bookings →
                                             </a>
                                             <span className="text-outline-variant">•</span>
                                             <a href="/" className="text-outline hover:text-foreground text-sm font-semibold">
                                                  Back to Home
                                             </a>
                                        </div>
                                    </div>
                               )
                          }
                    </div>
                    {currentStep !== 6 && (
                         <>
                              <div className="w-full lg:w-[380px] shrink-0">
                                   <BookingSummarySidebar
                                        flightInstance={instance}
                                        currentTotal={currentTotal}
                                        flightFare={flightFare}
                                        ancillaryTotal={ancillaryTotal}
                                        selectedSeats={selectedSeats}
                                        maxPassengers={passengers}
                                        currentStep={currentStep}
                                        moveToNextStep={handleNextStep}
                                        isCurrentStepCompleted={isCurrentStepCompleted()}
                                        isSubmitting={isSubmitting}
                                        isHolding={isHolding}
                                   />
                              </div>

                              {/* Mobile Sticky Bottom Floating Action Bar */}
                              <div className="fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-outline-variant/40 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.15)] flex items-center justify-between lg:hidden">
                                   <div className="flex flex-col">
                                        <div className="flex items-center gap-1.5 text-xs text-outline font-semibold">
                                             <span>Step {currentStep} of 5</span>
                                             {selectedSeats.length > 0 && (
                                                  <>
                                                       <span>•</span>
                                                       <span className="text-primary font-bold">{selectedSeats.length} Seat{selectedSeats.length > 1 ? 's' : ''}</span>
                                                  </>
                                             )}
                                        </div>
                                        <span className="text-xl font-bold text-primary">
                                             {selectedCabin ? `₹ ${currentTotal.toLocaleString('en-IN')}` : 'Select Class'}
                                        </span>
                                   </div>
                                   <button
                                        type="button"
                                        disabled={!isCurrentStepCompleted() || isSubmitting || isHolding}
                                        onClick={() => handleNextStep(currentStep + 1)}
                                        className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-bold text-sm shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer hover:bg-primary/90 transition-all flex items-center gap-1.5"
                                   >
                                        {isSubmitting ? 'Processing...' : isHolding ? 'Securing Seats...' : currentStep === 5 ? 'Confirm & Pay' : currentStep === 4 ? 'Review & Pay' : currentStep === 3 ? 'Lock Seats & Extras' : 'Continue →'}
                                   </button>
                              </div>
                         </>
                    )}
               </div>
          </div>
     );
};

export default BookFlight;
