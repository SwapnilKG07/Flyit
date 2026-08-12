import React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TextField, Label, Input, Select, Switch, Button, Separator, ListBox, ListBoxItem, Typography } from "@heroui/react";
import { aircraftSchema, type AircraftFormValues } from "../schemas/aircraftSchema";
import type { AircraftRequest } from "../../../types";
import { useCreateAircraft, useUpdateAircraft } from "../api/aircraftsManagement";
import { useListAirports } from "../../flights/hooks/useListAirports";

interface AircraftFormProps {
  initialData: AircraftRequest | null;
  aircraftId: number | null;
  onSubmit: (needRefresh: boolean) => void;
}

const AircraftForm: React.FC<AircraftFormProps> = ({ initialData, aircraftId, onSubmit }) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AircraftFormValues>({
    resolver: zodResolver(aircraftSchema),
    defaultValues: {
      code: initialData?.code ?? "",
      model: initialData?.model ?? "",
      manufacturer: initialData?.manufacturer ?? "",
      seatingCapacity: initialData?.seatingCapacity ?? 0,
      economySeats: initialData?.economySeats ?? 0,
      premiumEconomySeats: initialData?.premiumEconomySeats ?? 0,
      businessSeats: initialData?.businessSeats ?? 0,
      firstClassSeats: initialData?.firstClassSeats ?? 0,
      rangeKm: initialData?.rangeKm ?? 0,
      cruisingSpeedKmh: initialData?.cruisingSpeedKmh ?? 0,
      maxAltitudeFt: initialData?.maxAltitudeFt ?? 0,
      yearOfManufacture: initialData?.yearOfManufacture ?? new Date().getFullYear(),
      registrationDate: initialData?.registrationDate ?? "",
      nextMaintenanceDate: initialData?.nextMaintenanceDate ?? "",
      status: initialData?.status ?? "ACTIVE",
      isAvailable: initialData?.isAvailable ?? true,
      currentAirportId: initialData?.currentAirportId ?? 0,
    },
  });

  const { execute } = useCreateAircraft();
  const { airports } = useListAirports();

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
            <Input id='code' {...register("code")} placeholder="e.g. N12345" variant="secondary" className='rounded-md' />
            {errors.code && <span className="text-red-500 text-xs">{errors.code.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.model} className="w-full flex flex-col gap-1">
            <Label>Model</Label>
            <Input {...register("model")} placeholder="e.g. Boeing 737 MAX" variant="secondary" className='rounded-md' />
            {errors.model && <span className="text-red-500 text-xs">{errors.model.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.manufacturer} className="w-full flex flex-col gap-1">
            <Label >Manufacturer</Label>
            <Input {...register("manufacturer")} placeholder="e.g. Boeing" variant="secondary" className='rounded-md' />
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

                  selectedKey={field.value}
                  onSelectionChange={field.onChange}
                  isInvalid={!!errors.status}
                  className="w-full mt-1 rounded-md"
                  variant="secondary"
                >
                  <Label className="text-xs font-medium text-tertiary uppercase tracking-wider mb-1">Status</Label>
                  <Select.Trigger>
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Popover>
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

          <Controller
            name="isAvailable"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-3 mt-5">
                <Switch
                  className='rounded-md'
                  isSelected={field.value}
                  onChange={field.onChange}
                />
                <span className="text-sm font-medium">Available for Booking</span>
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
                  selectedKey={field.value ? field.value.toString() : undefined}
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0];
                    field.onChange(selected ? Number(selected) : undefined);
                  }}
                  isInvalid={!!errors.currentAirportId}
                  className="w-full rounded-md"
                  variant="secondary"
                >
                  <Label className="text-xs font-medium text-tertiary uppercase tracking-wider mb-1">Current Location (Airport)</Label>
                  <Select.Trigger>
                    <Select.Value placeholder="Select an airport" />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox items={airports ?? []}>
                      {(airport) => (
                        <ListBoxItem 
                          key={airport.id.toString()} 
                          id={airport.id.toString()} 
                          textValue={`${airport.name} (${airport.iataCode})`}
                        >
                          {airport.name} ({airport.iataCode})
                        </ListBoxItem>
                      )}
                    </ListBox>
                  </Select.Popover>
                </Select>
                {errors.currentAirportId && <span className="text-red-500 text-xs">{errors.currentAirportId.message}</span>}
              </div>
            )}
          />
        </div>
      </section>

      <Separator className="my-2" />

      {/* Capacity Section */}
      <section>
        <Typography type='body' className="font-bold">Capacity Configuration</Typography>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <TextField isInvalid={!!errors.seatingCapacity} className="w-full flex flex-col gap-1">
            <Label >Total Capacity</Label>
            <Input type="number" {...register("seatingCapacity")} variant="secondary" className='rounded-md' />
            {errors.seatingCapacity && <span className="text-red-500 text-xs">{errors.seatingCapacity.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.economySeats} className="w-full flex flex-col gap-1">
            <Label >Economy Seats</Label>
            <Input type="number" {...register("economySeats")} variant="secondary" className='rounded-md' />
            {errors.economySeats && <span className="text-red-500 text-xs">{errors.economySeats.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.premiumEconomySeats} className="w-full flex flex-col gap-1">
            <Label >Premium Economy</Label>
            <Input type="number" {...register("premiumEconomySeats")} variant="secondary" className='rounded-md' />
            {errors.premiumEconomySeats && <span className="text-red-500 text-xs">{errors.premiumEconomySeats.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.businessSeats} className="w-full flex flex-col gap-1">
            <Label >Business Seats</Label>
            <Input type="number" {...register("businessSeats")} variant="secondary" className='rounded-md' />
            {errors.businessSeats && <span className="text-red-500 text-xs">{errors.businessSeats.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.firstClassSeats} className="w-full flex flex-col gap-1">
            <Label >First Class</Label>
            <Input type="number" {...register("firstClassSeats")} variant="secondary" className='rounded-md' />
            {errors.firstClassSeats && <span className="text-red-500 text-xs">{errors.firstClassSeats.message}</span>}
          </TextField>
        </div>
      </section>

      <Separator className="my-2" />

      {/* Technical Specs */}
      <section>
        <Typography type='body' className="font-bold">Technical Specifications</Typography>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField isInvalid={!!errors.rangeKm} className="w-full flex flex-col gap-1">
            <Label >Range (km)</Label>
            <Input type="number" {...register("rangeKm")} variant="secondary" className='rounded-md' />
            {errors.rangeKm && <span className="text-red-500 text-xs">{errors.rangeKm.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.cruisingSpeedKmh} className="w-full flex flex-col gap-1">
            <Label >Cruising Speed (km/h)</Label>
            <Input type="number" {...register("cruisingSpeedKmh")} variant="secondary" className='rounded-md' />
            {errors.cruisingSpeedKmh && <span className="text-red-500 text-xs">{errors.cruisingSpeedKmh.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.maxAltitudeFt} className="w-full flex flex-col gap-1" >
            <Label >Max Altitude (ft)</Label>
            <Input type="number" {...register("maxAltitudeFt")} variant="secondary" className='rounded-md' />
            {errors.maxAltitudeFt && <span className="text-red-500 text-xs">{errors.maxAltitudeFt.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.yearOfManufacture} className="w-full flex flex-col gap-1">
            <Label >Year of Manufacture</Label>
            <Input type="number" {...register("yearOfManufacture")} variant="secondary" className='rounded-md' />
            {errors.yearOfManufacture && <span className="text-red-500 text-xs">{errors.yearOfManufacture.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.registrationDate} className="w-full flex flex-col gap-1">
            <Label >Registration Date</Label>
            <Input type="date" {...register("registrationDate")} variant="secondary" className='rounded-md' />
            {errors.registrationDate && <span className="text-red-500 text-xs">{errors.registrationDate.message}</span>}
          </TextField>

          <TextField isInvalid={!!errors.nextMaintenanceDate} className="w-full flex flex-col gap-1">
            <Label >Next Maintenance Date</Label>
            <Input type="date" {...register("nextMaintenanceDate")} variant="secondary" className='rounded-md' />
            {errors.nextMaintenanceDate && <span className="text-red-500 text-xs">{errors.nextMaintenanceDate.message}</span>}
          </TextField>
        </div>
      </section>
    </form>
  );
};

export default AircraftForm;