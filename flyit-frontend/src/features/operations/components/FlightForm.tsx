import React, { useEffect, useMemo } from 'react'
import type { FlightRequest } from '../../../types';
import { useForm, Controller } from 'react-hook-form';
import { type FlightFormValues, flightsSchema } from '../shcema/flightsSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateFlight, useUpdateFlight } from '../hooks/flightOperations';
import { Input, Label, TextField, Typography, Select, ListBox, ListBoxItem } from '@heroui/react';
import { useListAirports } from '../../flights/hooks/useListAirports';
import { useListAircrafts } from '../../aircrafts/api/aircraftsManagement';


const getFlightFormValues = (initialData: FlightRequest | null): FlightFormValues => ({
     flightNumber: initialData?.flightNumber ?? "",
     airlineId: initialData?.airlineId ?? undefined,
     departureAirportId: initialData?.departureAirportId || ("" as any),
     arrivalAirportId: initialData?.arrivalAirportId || ("" as any),
     economyPrice: initialData?.economyPrice || ("" as any),
     businessPrice: initialData?.businessPrice || ("" as any),
     firstClassPrice: initialData?.firstClassPrice || ("" as any),
     isOperational: initialData?.isOperational ?? true
});

interface FlightFormProps {
     initialData: FlightRequest | null;
     flightId: number | null;
     onSubmit: (needRefresh: boolean) => void;
     setIsSubmitting: (isSubmitting: boolean) => void;
}
const FlightForm: React.FC<FlightFormProps> = ({
     initialData,
     flightId,
     onSubmit,
     setIsSubmitting
}) => {
     const formValues = useMemo(() => getFlightFormValues(initialData), [initialData]);
     const {
          register,
          handleSubmit,
          control,
          watch,
          reset,
          formState: { errors },
     } = useForm<FlightFormValues>({
          resolver: zodResolver(flightsSchema),
          defaultValues: formValues
     })

     useEffect(() => {
          reset(formValues);
     }, [formValues, reset]);

     const { createFlight } = useCreateFlight();
     const { updateFlight } = useUpdateFlight();

     const handleFormSubmit = async (data: FlightFormValues) => {
          setIsSubmitting(true);
          try {
               // 1. Map form values to the updated FlightRequest structure
               const requestPayload: FlightRequest = {
                    ...data,
                    isOperational: data.isOperational ?? true
               };

               console.log("Submitting payload: ", requestPayload);

               // 2. Decide whether to create or update based on if we have a flightId
               let result;
               if (flightId) {
                    result = await updateFlight(flightId, requestPayload);
               } else {
                    result = await createFlight(requestPayload);
               }

               // 3. Handle success or failure
               if (result?.success) {
                    onSubmit(true); // Close drawer & signal parent to refresh table
               } else {
                    console.error("Failed to save aircraft API error:", result?.error);
                    // (Optional: Show an error toast to the user here)
               }
          } catch (error) {
               console.error("Unexpected error saving flight", error);
          } finally {
               setIsSubmitting(false);
          }
     };

     const { airports, loading: airportsLoading } = useListAirports();

     const departureAirportId = watch('departureAirportId');
     const arrivalAirportId = watch('arrivalAirportId');

     // Filter out the selected origin from the destination list and vice versa
     const availableOriginAirports = (airports ?? []).filter((a: any) => a.id !== arrivalAirportId);
     const availableDestinationAirports = (airports ?? []).filter((a: any) => a.id !== departureAirportId);

     return (
          <form id="flight-form" onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-6 p-2">
               <section>
                    <Typography type='body' className="font-bold mb-2 text-primary text-sm">Route Details</Typography>
                    <TextField isInvalid={!!errors.flightNumber} className="w-full flex flex-col gap-1">
                         <Label htmlFor="flightNo" isDisabled={!!flightId}>Flight Number</Label>
                         <Controller
                              name="flightNumber"
                              control={control}
                              render={({ field }) => (
                                   <Input {...field} aria-label="Flight Number" disabled={!!flightId} id='flightNo' placeholder="e.g. FL-101" variant="secondary" className='rounded-md' />
                              )}
                         />
                         {errors.flightNumber && <span className="text-red-500 text-xs">{errors.flightNumber.message}</span>}
                    </TextField>

                    <div className="flex flex-col gap-4 mt-4">
                         <Controller
                              name="departureAirportId"
                              control={control}
                              render={({ field }) => (
                                   <div className="flex flex-col gap-1">
                                        <Select
                                             aria-label="Departure Airport"
                                             isDisabled={airportsLoading || !!flightId}
                                             selectedKey={field.value ? field.value.toString() : null}
                                             onSelectionChange={(key: any) => {
                                                  field.onChange(key ? Number(key) : undefined);
                                             }}
                                             isInvalid={!!errors.departureAirportId}
                                             className="w-full rounded-md"
                                             variant="secondary"
                                             placeholder={airportsLoading ? "Loading airports..." : "Select origin"}
                                        >
                                             <Label>Departure</Label>
                                             <Select.Trigger>
                                                  <Select.Value />
                                             </Select.Trigger>
                                             <Select.Popover>
                                                  <ListBox items={availableOriginAirports}>
                                                       {(airport: any) => {
                                                            const airportId = airport.id ?? airport.Id;
                                                            return (
                                                                 <ListBoxItem key={airportId?.toString()} id={airportId?.toString()} textValue={`${airport.name} (${airport.iataCode})`}>
                                                                      {airport.name} ({airport.iataCode})
                                                                 </ListBoxItem>
                                                            );
                                                       }}
                                                  </ListBox>
                                             </Select.Popover>
                                        </Select>
                                        {errors.departureAirportId && <span className="text-red-500 text-xs">{errors.departureAirportId.message}</span>}
                                   </div>
                              )}
                         />

                         <Controller
                              name="arrivalAirportId"
                              control={control}
                              render={({ field }) => (
                                   <div className="flex flex-col gap-1">
                                        <Select
                                             aria-label="Arrival Airport"
                                             isDisabled={airportsLoading || !!flightId}
                                             selectedKey={field.value ? field.value.toString() : null}
                                             onSelectionChange={(key: any) => {
                                                  field.onChange(key ? Number(key) : undefined);
                                             }}
                                             isInvalid={!!errors.arrivalAirportId}
                                             className="w-full rounded-md"
                                             variant="secondary"
                                             placeholder={airportsLoading ? "Loading airports..." : "Select destination"}
                                        >
                                             <Label>Arrival</Label>
                                             <Select.Trigger>
                                                  <Select.Value />
                                             </Select.Trigger>
                                             <Select.Popover>
                                                  <ListBox items={availableDestinationAirports}>
                                                       {(airport: any) => {
                                                            const airportId = airport.id ?? airport.Id;
                                                            return (
                                                                 <ListBoxItem key={airportId?.toString()} id={airportId?.toString()} textValue={`${airport.name} (${airport.iataCode})`}>
                                                                      {airport.name} ({airport.iataCode})
                                                                 </ListBoxItem>
                                                            );
                                                       }}
                                                  </ListBox>
                                             </Select.Popover>
                                        </Select>
                                        {errors.arrivalAirportId && <span className="text-red-500 text-xs">{errors.arrivalAirportId.message}</span>}
                                   </div>
                              )}
                         />
                    </div>
               </section>


               <section>
                    <Typography type='body' className="font-bold mb-2 text-primary text-sm">Pricing (Per Seat)</Typography>

                    <div className="flex flex-col gap-4 mt-4">
                         <TextField isInvalid={!!errors.economyPrice} className="w-full flex flex-col gap-1">
                              <Controller
                                   name="economyPrice"
                                   control={control}
                                   render={({ field }) => (
                                        <Input {...field} aria-label="Economy Class Price" value={field.value?.toString() || ''} id='economyPrice' type="number" placeholder="Economy Class Price" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                                   )}
                              />
                              {errors.economyPrice && <span className="text-red-500 text-xs">{errors.economyPrice.message}</span>}
                         </TextField>

                         <TextField isInvalid={!!errors.businessPrice} className="w-full flex flex-col gap-1">
                              <Controller
                                   name="businessPrice"
                                   control={control}
                                   render={({ field }) => (
                                        <Input {...field} aria-label="Business Class Price" value={field.value?.toString() || ''} id='businessPrice' type="number" placeholder="Business Class Price" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                                   )}
                              />
                              {errors.businessPrice && <span className="text-red-500 text-xs">{errors.businessPrice.message}</span>}
                         </TextField>

                         <TextField isInvalid={!!errors.firstClassPrice} className="w-full flex flex-col gap-1">
                              <Controller
                                   name="firstClassPrice"
                                   control={control}
                                   render={({ field }) => (
                                        <Input {...field} aria-label="First Class Price" value={field.value?.toString() || ''} id='firstClassPrice' type="number" placeholder="First Class Price" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                                   )}
                              />
                              {errors.firstClassPrice && <span className="text-red-500 text-xs">{errors.firstClassPrice.message}</span>}
                         </TextField>
                    </div>
               </section>
          </form>
     )
}

export default FlightForm
