import React, { useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TextField, Label, Input, Separator, Typography } from '@heroui/react';
import toast from 'react-hot-toast';
import { createCity, updateCity, type CityRequest, type CityResponse } from '../../../api/locationApi';
import { SearchableTimezoneDropdown } from '../../../components/ui/SearchableTimezoneDropdown';

// ─── Schema ───────────────────────────────────────────────────────────────────
const citySchema = z.object({
    name: z.string().min(2, 'Name is required'),
    cityCode: z.string().min(2, 'City code is required').max(5).toUpperCase(),
    countryCode: z.string().length(2, 'Must be a 2-letter ISO country code').toUpperCase(),
    countryName: z.string().min(2, 'Country name is required'),
    regionCode: z.string().max(10).optional(),
    timeZoneOffset: z.string().max(50).optional(),
});
type CityFormValues = z.infer<typeof citySchema>;

// ─── Props ────────────────────────────────────────────────────────────────────
interface CityFormProps {
    initialData: CityResponse | null;
    onSubmit: (needRefresh: boolean) => void;
}

const CityForm: React.FC<CityFormProps> = ({ initialData, onSubmit }) => {
    const defaults = useMemo<CityFormValues>(() => ({
        name: initialData?.name ?? '',
        cityCode: initialData?.cityCode ?? '',
        countryCode: initialData?.countryCode ?? '',
        countryName: initialData?.countryName ?? '',
        regionCode: initialData?.regionCode ?? '',
        timeZoneOffset: initialData?.timeZoneOffset ?? '',
    }), [initialData]);

    const { handleSubmit, control, reset, formState: { errors, isSubmitting } } =
        useForm<CityFormValues>({ resolver: zodResolver(citySchema), defaultValues: defaults });

    useEffect(() => { reset(defaults); }, [defaults, reset]);

    const handleFormSubmit = async (data: CityFormValues) => {
        const payload: CityRequest = {
            ...data,
            cityCode: data.cityCode.toUpperCase(),
            countryCode: data.countryCode.toUpperCase(),
        };
        try {
            if (initialData?.id) {
                await updateCity(initialData.id, payload);
                toast.success(`${data.name} updated`);
            } else {
                await createCity(payload);
                toast.success(`${data.name} created`);
            }
            onSubmit(true);
        } catch {
            toast.error('Failed to save city');
        }
    };

    const f = (name: keyof CityFormValues, label: string, placeholder: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
        <TextField isInvalid={!!errors[name]} className="w-full flex flex-col gap-1">
            <Label>{label}</Label>
            <Controller name={name} control={control} render={({ field }) => (
                <Input
                    {...field}
                    value={field.value ?? ''}
                    aria-label={label}
                    placeholder={placeholder}
                    variant="secondary"
                    className="rounded-md"
                    {...extra}
                />
            )} />
            {errors[name] && <span className="text-red-500 text-xs">{errors[name]?.message}</span>}
        </TextField>
    );

    return (
        <form id="city-form" onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-6 p-2">
            <section>
                <Typography type="body" className="font-bold mb-3">City Details</Typography>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {f('name', 'City Name', 'e.g. Mumbai')}
                    {f('cityCode', 'City Code', 'e.g. BOM')}
                    {f('countryCode', 'Country Code (ISO)', 'e.g. IN')}
                    {f('countryName', 'Country Name', 'e.g. India')}
                </div>
            </section>

            <Separator className="my-1" />

            <section>
                <Typography type="body" className="font-bold mb-3">Optional Details</Typography>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {f('regionCode', 'Region Code', 'e.g. MH')}
                    <Controller
                        name="timeZoneOffset"
                        control={control}
                        render={({ field }) => (
                            <SearchableTimezoneDropdown
                                label="Time Zone ID"
                                placeholder="Select timezone (e.g. Asia/Kolkata)"
                                value={field.value}
                                onChange={field.onChange}
                                isInvalid={!!errors.timeZoneOffset}
                                errorMessage={errors.timeZoneOffset?.message}
                            />
                        )}
                    />
                </div>
            </section>

            {/* Hidden submit — triggered by footer button via form="city-form" */}
            <button type="submit" hidden disabled={isSubmitting} />
        </form>
    );
};

export default CityForm;
