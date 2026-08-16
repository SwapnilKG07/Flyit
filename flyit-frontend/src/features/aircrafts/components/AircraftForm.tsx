import React, { useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TextField, Label, Input, Select, Switch, Separator, ListBox, ListBoxItem, Typography } from "@heroui/react";
import { aircraftSchema, type AircraftFormValues } from "../schemas/aircraftSchema";
import type { AircraftRequest } from "../../../types";
import { useCreateAircraft, useUpdateAircraft } from "../api/aircraftsManagement";
import { useListAirports } from "../../flights/hooks/useListAirports";

interface AircraftFormProps {
  initialData: AircraftRequest | null;
  aircraftId: number | null;
  onSubmit: (needRefresh: boolean) => void;
}

const getAircraftFormValues = (initialData: AircraftRequest | null): AircraftFormValues => ({
  code: initialData?.code ?? "",
  model: initialData?.model ?? "",
  manufacturer: initialData?.manufacturer ?? "",
  seatingCapacity: initialData?.seatingCapacity ?? ("" as any),
  economySeats: initialData?.economySeats ?? ("" as any),
  premiumEconomySeats: initialData?.premiumEconomySeats ?? ("" as any),
  businessSeats: initialData?.businessSeats ?? ("" as any),
  firstClassSeats: initialData?.firstClassSeats ?? ("" as any),
  rangeKm: initialData?.rangeKm ?? ("" as any),
  cruisingSpeedKmh: initialData?.cruisingSpeedKmh ?? ("" as any),
  maxAltitudeFt: initialData?.maxAltitudeFt ?? ("" as any),
  yearOfManufacture: initialData?.yearOfManufacture ?? new Date().getFullYear(),
  registrationDate: initialData?.registrationDate ?? "",
  nextMaintenanceDate: initialData?.nextMaintenanceDate ?? "",
  status: initialData?.status ?? "ACTIVE",
  isAvailable: initialData?.isAvailable ?? true,
  currentAirportId: initialData?.currentAirportId ?? ("" as any),
});

const AircraftForm: React.FC<AircraftFormProps> = ({ initialData, aircraftId, onSubmit }) => {
  const formValues = useMemo(() => getAircraftFormValues(initialData), [initialData]);
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AircraftFormValues>({
    resolver: zodResolver(aircraftSchema),
    defaultValues: formValues,
  });

  useEffect(() => {
    reset(formValues);
  }, [formValues, reset]);

  const economy = watch("economySeats");
  const premium = watch("premiumEconomySeats");
  const business = watch("businessSeats");
  const first = watch("firstClassSeats");
  const totalCapacity = watch("seatingCapacity");

  useEffect(() => {
    const e = Number(economy) || 0;
    const p = Number(premium) || 0;
    const b = Number(business) || 0;
    const f = Number(first) || 0;
    setValue("seatingCapacity", e + p + b + f);
  }, [economy, premium, business, first, setValue]);

  const { airports, loading: airportsLoading } = useListAirports();

  // Call your hooks at the top of the component
  const { execute: executeCreate } = useCreateAircraft();
  const { execute: executeUpdate } = useUpdateAircraft();

  const handleFormSubmit = async (data: AircraftFormValues) => {
    try {
      // 1. Map AircraftFormValues to AircraftRequest. 
      // They are identical, but we convert empty strings from the date pickers to `undefined` 
      // so we don't send invalid empty date strings to the Java backend.
      const requestPayload: AircraftRequest = {
        ...data,
        registrationDate: data.registrationDate || undefined,
        nextMaintenanceDate: data.nextMaintenanceDate || undefined,
        currentAirportId: data.currentAirportId || undefined,
      };

      console.log("Submitting payload: ", requestPayload);

      // 2. Decide whether to create or update based on if we have an aircraftId
      let result;
      if (aircraftId) {
        result = await executeUpdate(aircraftId, requestPayload);
      } else {
        result = await executeCreate(requestPayload);
      }

      // 3. Handle success or failure
      if (result.success) {
        onSubmit(true); // Close drawer & signal parent to refresh table
      } else {
        console.error("Failed to save aircraft API error:", result.error);
        // (Optional: Show an error toast to the user here)
      }
    } catch (error) {
      console.error("Unexpected error saving aircraft", error);
    }
  };

  return (
    <form id="aircraft-form" onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-6 p-2">
      {/* Basic Details Section */}
      <section>
        <Typography type='body' className="font-bold">Basic Details</Typography>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField isInvalid={!!errors.code} className="w-full flex flex-col gap-1">
            <Label htmlFor="code">Aircraft Code</Label>
            <Controller name="code" control={control} render={({ field }) => (
              <Input id='code' {...field} aria-label="Aircraft Code" placeholder="e.g. N12345" variant="secondary" className='rounded-md' />
            )} />
            {errors.code && <span className="text-red-500 text-xs">{errors.code.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.model} className="w-full flex flex-col gap-1">
            <Label>Model</Label>
            <Controller name="model" control={control} render={({ field }) => (
              <Input {...field} aria-label="Model" placeholder="e.g. Boeing 737 MAX" variant="secondary" className='rounded-md' />
            )} />
            {errors.model && <span className="text-red-500 text-xs">{errors.model.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.manufacturer} className="w-full flex flex-col gap-1">
            <Label >Manufacturer</Label>
            <Controller name="manufacturer" control={control} render={({ field }) => (
              <Input {...field} aria-label="Manufacturer" placeholder="e.g. Boeing" variant="secondary" className='rounded-md' />
            )} />
            {errors.manufacturer && <span className="text-red-500 text-xs">{errors.manufacturer.message}</span>}
          </TextField>
        </div>
      </section>

      <Separator className="my-2" />

      {/* Operational Status Section */}
      <section>
        <Typography type='body' className="font-bold">Operational Status</Typography>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col gap-1 w-full">
                <Select
                  aria-label="Status"
                  selectedKey={field.value}
                  onSelectionChange={field.onChange}
                  isInvalid={!!errors.status}
                  className="w-full mt-1 rounded-md"
                  variant="secondary"
                >
                  <Label>Status</Label>
                  <Select.Trigger className='rounded-md'>
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Popover className='rounded-md'>
                    <ListBox>
                      <ListBoxItem className='rounded-md' id="ACTIVE">Active</ListBoxItem>
                      <ListBoxItem className='rounded-md' id="MAINTENANCE">Maintenance</ListBoxItem>
                      <ListBoxItem className='rounded-md' id="RETIRED">Retired</ListBoxItem>
                      <ListBoxItem className='rounded-md' id="INACTIVE">Inactive</ListBoxItem>
                    </ListBox>
                  </Select.Popover>
                </Select>
                {errors.status && <span className="text-red-500 text-xs">{errors.status.message}</span>}
              </div>
            )}
          />

        </div>
        <div className="mt-4">
          <Controller
            name="currentAirportId"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col gap-1 w-full">
                <Select
                  aria-label="Current Location (Airport)"
                  isDisabled={airportsLoading}
                  placeholder={airportsLoading ? "Loading airports..." : "Select airport"}
                  selectedKey={field.value ? field.value.toString() : undefined}
                  onSelectionChange={(key) => {
                    field.onChange(key ? Number(key) : undefined);
                  }}
                  isInvalid={!!errors.currentAirportId}
                  className="w-full rounded-md"
                  variant="secondary"
                >
                  <Label>Current Location (Airport)</Label>
                  <Select.Trigger className='rounded-md'>
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Popover className='rounded-md'>
                    <ListBox items={airports ?? []} className="rounded-md">
                      {(airport: any) => {
                        const airportId = airport.id ?? airport.Id;
                        return (
                        <ListBoxItem
                          key={airportId?.toString()}
                          id={airportId?.toString()}
                          textValue={`${airport.name} (${airport.iataCode})`}
                        >
                          {airport.name} ({airport.iataCode})
                        </ListBoxItem>
                      )}}
                    </ListBox>
                  </Select.Popover>
                </Select>
                {errors.currentAirportId && <span className="text-red-500 text-xs">{errors.currentAirportId.message}</span>}
              </div>
            )}
          />
        </div>
        <Controller
          name="isAvailable"
          control={control}
          render={({ field }) => (
            <Switch className='mt-5' isSelected={field.value} onChange={field.onChange}>
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                Available for Booking
              </Switch.Content>
            </Switch>
          )}
        />
      </section>

      <Separator className="my-2" />

      {/* Capacity Section */}
      <section>
        <Typography type='body' className="font-bold">Capacity Configuration</Typography>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">

          <TextField isInvalid={!!errors.economySeats} className="w-full flex flex-col gap-1">
            <Label >Economy Seats</Label>
            <Controller name="economySeats" control={control} render={({ field }) => (
              <Input {...field} value={field.value?.toString() || ''} type="number" aria-label="Economy Seats" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
            )} />
            {errors.economySeats && <span className="text-red-500 text-xs">{errors.economySeats.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.premiumEconomySeats} className="w-full flex flex-col gap-1">
            <Label >Premium Economy</Label>
            <Controller name="premiumEconomySeats" control={control} render={({ field }) => (
              <Input {...field} value={field.value?.toString() || ''} type="number" aria-label="Premium Economy" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
            )} />
            {errors.premiumEconomySeats && <span className="text-red-500 text-xs">{errors.premiumEconomySeats.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.businessSeats} className="w-full flex flex-col gap-1">
            <Label >Business Seats</Label>
            <Controller name="businessSeats" control={control} render={({ field }) => (
              <Input {...field} value={field.value?.toString() || ''} type="number" aria-label="Business Seats" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
            )} />
            {errors.businessSeats && <span className="text-red-500 text-xs">{errors.businessSeats.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.firstClassSeats} className="w-full flex flex-col gap-1">
            <Label >First Class</Label>
            <Controller name="firstClassSeats" control={control} render={({ field }) => (
              <Input {...field} value={field.value?.toString() || ''} type="number" aria-label="First Class" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
            )} />
            {errors.firstClassSeats && <span className="text-red-500 text-xs">{errors.firstClassSeats.message}</span>}
          </TextField>
        </div>

        <div className="mt-5 flex justify-between items-center p-4 bg-default-100 rounded-lg border border-default-200">
          <span className="font-medium text-default-700">Total Seating Capacity</span>
          <div className="text-xl font-bold text-primary">{totalCapacity || 0} <span className="text-sm font-normal text-default-500">seats</span></div>
        </div>
      </section>

      <Separator className="my-2" />

      {/* Technical Specs */}
      <section>
        <Typography type='body' className="font-bold">Technical Specifications</Typography>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField isInvalid={!!errors.rangeKm} className="w-full flex flex-col gap-1">
            <Label >Range (km)</Label>
            <Controller name="rangeKm" control={control} render={({ field }) => (
              <Input {...field} value={field.value?.toString() || ''} type="number" aria-label="Range" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
            )} />
            {errors.rangeKm && <span className="text-red-500 text-xs">{errors.rangeKm.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.cruisingSpeedKmh} className="w-full flex flex-col gap-1">
            <Label >Cruising Speed (km/h)</Label>
            <Controller name="cruisingSpeedKmh" control={control} render={({ field }) => (
              <Input {...field} value={field.value?.toString() || ''} type="number" aria-label="Cruising Speed" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
            )} />
            {errors.cruisingSpeedKmh && <span className="text-red-500 text-xs">{errors.cruisingSpeedKmh.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.maxAltitudeFt} className="w-full flex flex-col gap-1" >
            <Label >Max Altitude (ft)</Label>
            <Controller name="maxAltitudeFt" control={control} render={({ field }) => (
              <Input {...field} value={field.value?.toString() || ''} type="number" aria-label="Max Altitude" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
            )} />
            {errors.maxAltitudeFt && <span className="text-red-500 text-xs">{errors.maxAltitudeFt.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.yearOfManufacture} className="w-full flex flex-col gap-1">
            <Label >Year of Manufacture</Label>
            <Controller name="yearOfManufacture" control={control} render={({ field }) => (
              <Input {...field} value={field.value?.toString() || ''} type="number" aria-label="Year of Manufacture" variant="secondary" className='rounded-md' onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
            )} />
            {errors.yearOfManufacture && <span className="text-red-500 text-xs">{errors.yearOfManufacture.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.registrationDate} className="w-full flex flex-col gap-1">
            <Label >Registration Date</Label>
            <Controller name="registrationDate" control={control} render={({ field }) => (
              <Input type="date" {...field} aria-label="Registration Date" variant="secondary" className='rounded-md' />
            )} />
            {errors.registrationDate && <span className="text-red-500 text-xs">{errors.registrationDate.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.nextMaintenanceDate} className="w-full flex flex-col gap-1">
            <Label >Next Maintenance Date</Label>
            <Controller name="nextMaintenanceDate" control={control} render={({ field }) => (
              <Input type="date" {...field} aria-label="Next Maintenance Date" variant="secondary" className='rounded-md' />
            )} />
            {errors.nextMaintenanceDate && <span className="text-red-500 text-xs">{errors.nextMaintenanceDate.message}</span>}
          </TextField>
        </div>
      </section>
    </form>
  );
};

export default AircraftForm;
