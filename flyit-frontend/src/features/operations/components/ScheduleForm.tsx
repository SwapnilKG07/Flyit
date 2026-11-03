import React, { useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Switch, TextField, Label, Typography } from '@heroui/react';
import { scheduleSchema, type ScheduleFormValues } from '../schema/scheduleSchema';
import { useCreateSchedule, useUpdateSchedule } from '../hooks/scheduleOperations';
import toast from 'react-hot-toast';
import type { FlightScheduleRequest } from '../../../types';

const DAYS_OF_WEEK = [
    { key: 'MONDAY', label: 'Monday' },
    { key: 'TUESDAY', label: 'Tuesday' },
    { key: 'WEDNESDAY', label: 'Wednesday' },
    { key: 'THURSDAY', label: 'Thursday' },
    { key: 'FRIDAY', label: 'Friday' },
    { key: 'SATURDAY', label: 'Saturday' },
    { key: 'SUNDAY', label: 'Sunday' }
];

const getFormValues = (initialData: any | null): ScheduleFormValues => ({
    departureTime: initialData?.departureTime ? initialData.departureTime.slice(0, 5) : "",
    arrivalTime: initialData?.arrivalTime ? initialData.arrivalTime.slice(0, 5) : "",
    startDate: initialData?.startDate || "",
    endDate: initialData?.endDate || "",
    operatingDays: initialData?.operatingDays || [],
});

interface ScheduleFormProps {
    initialData?: any | null;
    scheduleId?: number | null;
    flightId: number;
    onSubmit: (needRefresh: boolean) => void;
    setIsSubmitting: (isSubmitting: boolean) => void;
}

export const ScheduleForm: React.FC<ScheduleFormProps> = ({
    initialData = null,
    scheduleId = null,
    flightId,
    onSubmit,
    setIsSubmitting
}) => {
    const formValues = useMemo(() => getFormValues(initialData), [initialData]);
    
    const { control, handleSubmit, reset, formState: { errors } } = useForm<ScheduleFormValues>({
        resolver: zodResolver(scheduleSchema),
        defaultValues: formValues
    });

    useEffect(() => {
        reset(formValues);
    }, [formValues, reset]);

    const createSchedule = useCreateSchedule();
    const updateSchedule = useUpdateSchedule();

    const handleFormSubmit = async (data: ScheduleFormValues) => {
        setIsSubmitting(true);
        try {
            const requestPayload: FlightScheduleRequest = {
                flightId: flightId,
                ...data
            };

            let result;
            if (scheduleId) {
                result = await updateSchedule(scheduleId, requestPayload);
            } else {
                result = await createSchedule(requestPayload);
            }

            if (result?.success) {
                toast.success(scheduleId ? 'Schedule updated successfully!' : 'Schedule created successfully!');
                onSubmit(true); // Close drawer & signal parent to refresh table
            } else {
                toast.error(result?.error || 'Failed to save schedule');
                console.error("Failed to save schedule API error:", result?.error);
            }
        } catch (error) {
            toast.error('An unexpected error occurred.');
            console.error("Unexpected error saving schedule", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form id="schedule-form" onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-5 py-0">
            
            {/* DATE RANGE SECTION */}
            <div className="flex flex-col gap-3">
                <Typography type='body' className="font-bold mb-2 text-primary text-sm">Date Range</Typography>
                <div className="flex gap-4 w-full">
                    <div className="flex-1 w-full">
                        <TextField isInvalid={!!errors.startDate} className="w-full flex flex-col gap-1">
                            <Label htmlFor="startDate">Start Date</Label>
                            <Controller
                                name="startDate"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        id="startDate"
                                        type="date"
                                        variant="secondary"
                                        className="rounded-md"
                                    />
                                )}
                            />
                            {errors.startDate && (
                                <span className="text-danger text-xs">{errors.startDate.message}</span>
                            )}
                        </TextField>
                    </div>

                    <div className="flex-1 w-full">
                        <TextField isInvalid={!!errors.endDate} className="w-full flex flex-col gap-1">
                            <Label htmlFor="endDate">End Date</Label>
                            <Controller
                                name="endDate"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        id="endDate"
                                        type="date"
                                        variant="secondary"
                                        className="rounded-md"
                                    />
                                )}
                            />
                            {errors.endDate && (
                                <span className="text-danger text-xs">{errors.endDate.message}</span>
                            )}
                        </TextField>
                    </div>
                </div>
            </div>

            {/* TIMINGS SECTION */}
            <div className="flex flex-col gap-3">
                <Typography type='body' className="font-bold mb-2 text-primary text-sm">Timings</Typography>
                <div className="flex gap-4 w-full">
                    <div className="flex-1 w-full">
                        <TextField isInvalid={!!errors.departureTime} className="w-full flex flex-col gap-1">
                            <Label htmlFor="departureTime">Departure Time</Label>
                            <Controller
                                name="departureTime"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        id="departureTime"
                                        type="time"
                                        variant="secondary"
                                        className="rounded-md"
                                    />
                                )}
                            />
                            {errors.departureTime && (
                                <span className="text-danger text-xs">{errors.departureTime.message}</span>
                            )}
                        </TextField>
                    </div>

                    <div className="flex-1 w-full">
                        <TextField isInvalid={!!errors.arrivalTime} className="w-full flex flex-col gap-1">
                            <Label htmlFor="arrivalTime">Arrival Time</Label>
                            <Controller
                                name="arrivalTime"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        id="arrivalTime"
                                        type="time"
                                        variant="secondary"
                                        className="rounded-md"
                                    />
                                )}
                            />
                            {errors.arrivalTime && (
                                <span className="text-danger text-xs">{errors.arrivalTime.message}</span>
                            )}
                        </TextField>
                    </div>
                </div>
            </div>

            {/* OPERATING DAYS SECTION */}
            <div className="flex flex-col gap-2">
                <Typography type='body' className="font-bold mb-2 text-primary text-sm">Operating Days</Typography>
                
                <Controller
                    name="operatingDays"
                    control={control}
                    render={({ field }) => {
                        const activeDays: string[] = field.value || [];

                        const handleToggle = (dayKey: string) => {
                            const newDays = activeDays.includes(dayKey)
                                ? activeDays.filter(d => d !== dayKey)
                                : [...activeDays, dayKey];
                            field.onChange(newDays);
                        };

                        return (
                            <div className="flex flex-col gap-1">
                                {DAYS_OF_WEEK.map((day) => {
                                    const isSelected = activeDays.includes(day.key);
                                    return (
                                        <div
                                            key={day.key}
                                            className="flex justify-between items-center py-2 px-1 border-b border-outline-variant/30 last:border-b-0"
                                        >
                                            <span className="text-sm font-medium text-foreground">{day.label}</span>
                                            <Switch
                                                isSelected={isSelected}
                                                onChange={() => handleToggle(day.key)}
                                            >
                                                <Switch.Content>
                                                    <Switch.Control>
                                                        <Switch.Thumb />
                                                    </Switch.Control>
                                                </Switch.Content>
                                            </Switch>
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    }}
                />
                {errors.operatingDays && (
                    <span className="text-danger text-xs mt-1">{errors.operatingDays.message}</span>
                )}
            </div>
            
        </form>
    );
};
