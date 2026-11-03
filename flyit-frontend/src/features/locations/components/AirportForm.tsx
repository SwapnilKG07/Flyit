import React, { useEffect, useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TextField, Label, Input, Select, ListBox, ListBoxItem, Separator, Typography } from '@heroui/react';
import toast from 'react-hot-toast';
import { createAirport, updateAirport, getCities, type AirportRequest, type CityResponse } from '../../../api/locationApi';
import type { AirportResponse } from '../../../types';

// ─── Schema ───────────────────────────────────────────────────────────────────
const airportSchema = z.object({
    name: z.string().min(2, 'Airport name is required'),
    iataCode: z.string().length(3, 'IATA code must be exactly 3 uppercase letters').toUpperCase(),
    cityId: z.number({ required_error: 'City selection is required' }),
    street: z.string().optional(),
    postalCode: z.string().optional(),
    latitude: z.union([z.number(), z.string()]).optional(),
    longitude: z.union([z.number(), z.string()]).optional(),
});
type AirportFormValues = z.infer<typeof airportSchema>;

// ─── Props ────────────────────────────────────────────────────────────────────
interface AirportFormProps {
    initialData: AirportResponse | null;
    preselectedCityId?: number | null;
    onSubmit: (needRefresh: boolean) => void;
}

const AirportForm: React.FC<AirportFormProps> = ({ initialData, preselectedCityId, onSubmit }) => {
    const [cities, setCities] = useState<CityResponse[]>([]);
    const [citiesLoading, setCitiesLoading] = useState(false);

    useEffect(() => {
        let mounted = true;
        setCitiesLoading(true);
        getCities(0, 100)
            .then((res) => {
                if (mounted) {
                    setCities(res.content || []);
                }
            })
            .catch(() => {
                toast.error('Failed to load cities for selection');
            })
            .finally(() => {
                if (mounted) setCitiesLoading(false);
            });
        return () => {
            mounted = false;
        };
    }, []);

    const defaults = useMemo<AirportFormValues>(() => ({
        name: initialData?.name ?? '',
        iataCode: initialData?.iataCode ?? '',
        cityId: initialData?.city?.id ?? preselectedCityId ?? ('' as any),
        street: initialData?.address?.street ?? '',
        postalCode: initialData?.address?.postalCode ?? '',
        latitude: initialData?.geoCode?.latitude ?? '',
        longitude: initialData?.geoCode?.longitude ?? '',
    }), [initialData, preselectedCityId]);

    const {
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<AirportFormValues>({
        resolver: zodResolver(airportSchema),
        defaultValues: defaults,
    });

    useEffect(() => {
        reset(defaults);
    }, [defaults, reset]);

    const handleFormSubmit = async (data: AirportFormValues) => {
        const payload: AirportRequest = {
            name: data.name.trim(),
            iataCode: data.iataCode.trim().toUpperCase(),
            cityId: Number(data.cityId),
            address: {
                street: data.street?.trim() || undefined,
                postalCode: data.postalCode?.trim() || undefined,
            },
            geoCode: {
                latitude: data.latitude !== '' && data.latitude !== undefined ? Number(data.latitude) : undefined,
                longitude: data.longitude !== '' && data.longitude !== undefined ? Number(data.longitude) : undefined,
            },
        };

        try {
            if (initialData?.id) {
                await updateAirport(initialData.id, payload);
                toast.success(`Airport ${data.name} updated`);
            } else {
                await createAirport(payload);
                toast.success(`Airport ${data.name} created`);
            }
            onSubmit(true);
        } catch {
            toast.error('Failed to save airport');
        }
    };

    return (
        <form id="airport-form" onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-6">
            {/* Section 1: Identification */}
            <section className="space-y-4">
                <div>
                    <Typography type="body" className="font-bold text-foreground">Airport Identification</Typography>
                    <p className="text-xs text-outline">Primary name, code, and parent metropolitan city</p>
                </div>

                <div className="flex flex-col gap-4">
                    {/* Full Width Airport Name */}
                    <TextField isInvalid={!!errors.name} className="w-full flex flex-col gap-1">
                        <Label className="text-xs font-semibold text-foreground">Airport Full Name</Label>
                        <Controller
                            name="name"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    value={field.value ?? ''}
                                    aria-label="Airport Name"
                                    placeholder="e.g. Netaji Subhash Chandra Bose International Airport"
                                    variant="secondary"
                                    className="rounded-xl h-10 text-sm"
                                />
                            )}
                        />
                        {errors.name && <span className="text-danger text-xs">{errors.name.message}</span>}
                    </TextField>

                    {/* IATA Code and Assigned City */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-1">
                            <TextField isInvalid={!!errors.iataCode} className="w-full flex flex-col gap-1">
                                <Label className="text-xs font-semibold text-foreground">IATA Code</Label>
                                <Controller
                                    name="iataCode"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            {...field}
                                            value={field.value ?? ''}
                                            aria-label="IATA Code"
                                            placeholder="e.g. CCU"
                                            variant="secondary"
                                            className="rounded-xl h-10 font-mono uppercase font-bold text-sm tracking-wider"
                                            maxLength={3}
                                        />
                                    )}
                                />
                                {errors.iataCode && <span className="text-danger text-xs">{errors.iataCode.message}</span>}
                            </TextField>
                        </div>

                        <div className="sm:col-span-2">
                            <Controller
                                name="cityId"
                                control={control}
                                render={({ field }) => (
                                    <div className="flex flex-col gap-1 w-full">
                                        <Select
                                            aria-label="Assigned City"
                                            isDisabled={citiesLoading}
                                            placeholder={citiesLoading ? 'Loading cities...' : 'Select City'}
                                            selectedKey={field.value ? field.value.toString() : undefined}
                                            onSelectionChange={(key) => {
                                                field.onChange(key ? Number(key) : undefined);
                                            }}
                                            isInvalid={!!errors.cityId}
                                            className="w-full rounded-xl"
                                            variant="secondary"
                                        >
                                            <Label className="text-xs font-semibold text-foreground">Assigned City</Label>
                                            <Select.Trigger className="rounded-xl h-10">
                                                <Select.Value />
                                            </Select.Trigger>
                                            <Select.Popover className="rounded-xl max-h-60">
                                                <ListBox items={cities} className="rounded-xl">
                                                    {(city) => (
                                                        <ListBoxItem
                                                            key={city.id.toString()}
                                                            id={city.id.toString()}
                                                            textValue={`${city.name} (${city.cityCode}) - ${city.countryName}`}
                                                        >
                                                            {city.name} ({city.cityCode}) — {city.countryName}
                                                        </ListBoxItem>
                                                    )}
                                                </ListBox>
                                            </Select.Popover>
                                        </Select>
                                        {errors.cityId && <span className="text-danger text-xs">{errors.cityId.message}</span>}
                                    </div>
                                )}
                            />
                        </div>
                    </div>
                </div>
            </section>

            <Separator className="border-outline-variant/30" />

            {/* Section 2: Address & Coordinates */}
            <section className="space-y-4">
                <div>
                    <Typography type="body" className="font-bold text-foreground">Address &amp; Geographic Coordinates</Typography>
                    <p className="text-xs text-outline">Precise GPS coordinates for route navigation and mapping</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField isInvalid={!!errors.street} className="w-full flex flex-col gap-1 sm:col-span-2">
                        <Label className="text-xs font-semibold text-foreground">Street / Terminal Area</Label>
                        <Controller
                            name="street"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    value={field.value ?? ''}
                                    aria-label="Street"
                                    placeholder="e.g. Jessore Rd, Dum Dum"
                                    variant="secondary"
                                    className="rounded-xl h-10 text-sm"
                                />
                            )}
                        />
                    </TextField>

                    <TextField isInvalid={!!errors.postalCode} className="w-full flex flex-col gap-1">
                        <Label className="text-xs font-semibold text-foreground">Postal Code / PIN</Label>
                        <Controller
                            name="postalCode"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    value={field.value ?? ''}
                                    aria-label="Postal Code"
                                    placeholder="e.g. 700052"
                                    variant="secondary"
                                    className="rounded-xl h-10 text-sm font-mono"
                                />
                            )}
                        />
                    </TextField>

                    <div className="hidden sm:block" />

                    <TextField isInvalid={!!errors.latitude} className="w-full flex flex-col gap-1">
                        <Label className="text-xs font-semibold text-foreground">Latitude</Label>
                        <Controller
                            name="latitude"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    type="number"
                                    step="any"
                                    value={field.value ?? ''}
                                    aria-label="Latitude"
                                    placeholder="e.g. 22.6547"
                                    variant="secondary"
                                    className="rounded-xl h-10 text-sm font-mono"
                                    onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))}
                                />
                            )}
                        />
                    </TextField>

                    <TextField isInvalid={!!errors.longitude} className="w-full flex flex-col gap-1">
                        <Label className="text-xs font-semibold text-foreground">Longitude</Label>
                        <Controller
                            name="longitude"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    type="number"
                                    step="any"
                                    value={field.value ?? ''}
                                    aria-label="Longitude"
                                    placeholder="e.g. 88.4467"
                                    variant="secondary"
                                    className="rounded-xl h-10 text-sm font-mono"
                                    onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))}
                                />
                            )}
                        />
                    </TextField>
                </div>
            </section>

            <button type="submit" hidden disabled={isSubmitting} />
        </form>
    );
};

export default AirportForm;
