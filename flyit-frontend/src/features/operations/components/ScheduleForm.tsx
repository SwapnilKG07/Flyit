import React, { useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Switch, TextField, Label, Typography } from '@heroui/react';
import { scheduleSchema, type ScheduleFormValues } from '../schema/scheduleSchema';
import { useCreateSchedule } from '../hooks/scheduleOperations';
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
    departureTime: initialData?.departureTime || "",
    arrivalTime: initialData?.arrivalTime || "",
    startDate: initialData?.startDate || "",
    endDate: initialData?.endDate || "",
    operatingDays: initialData?.operatingDays || [],
});

interface ScheduleFormProps {
    initialData: any | null;
    flightId: number;
    onSubmit: (needRefresh: boolean) => void;
    setIsSubmitting: (isSubmitting: boolean) => void;
}

export const ScheduleForm: React.FC<ScheduleFormProps> = ({
    initialData,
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

    const handleFormSubmit = async (data: ScheduleFormValues) => {
        setIsSubmitting(true);
        try {
            const requestPayload: FlightScheduleRequest = {
                flightId: flightId,
                ...data
            };

            const result = await createSchedule(requestPayload);

            if (result?.success) {
                toast.success('Schedule created successfully!');
                onSubmit(true); // Close drawer & signal parent to refresh table
            } else {
                toast.error(result?.error || 'Failed to create schedule');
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
                            {errors.startDate && <span className="text-red-500 text-xs">{errors.startDate.message}</span>}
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
                            {errors.endDate && <span className="text-red-500 text-xs">{errors.endDate.message}</span>}
                        </TextField>
                    </div>
                </div>
            </div>

            {/* TIME DETAILS SECTION */}
            <div className="flex flex-col gap-3">
                <Typography type='body' className="font-bold mb-2 text-primary text-sm">Time Details</Typography>
                <div className="flex gap-4 w-full">
                    <div className="flex-1 w-full">
                        <TextField isInvalid={!!errors.departureTime} className="w-full flex flex-col gap-1">
                            <Label htmlFor="departureTime">Departure (HH:mm)</Label>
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
                            {errors.departureTime && <span className="text-red-500 text-xs">{errors.departureTime.message}</span>}
                        </TextField>
                    </div>
                    <div className="flex-1 w-full">
                        <TextField isInvalid={!!errors.arrivalTime} className="w-full flex flex-col gap-1">
                            <Label htmlFor="arrivalTime">Arrival (HH:mm)</Label>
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
                            {errors.arrivalTime && <span className="text-red-500 text-xs">{errors.arrivalTime.message}</span>}
                        </TextField>
                    </div>
                </div>
            </div>

            {/* OPERATING DAYS SECTION */}
            <div className="flex flex-col gap-3">
                <Typography type='body' className="font-bold mb-2 text-primary text-sm">Operating Days</Typography>
                <Controller
                    name="operatingDays"
                    control={control}
                    render={({ field: { value, onChange } }) => (
                        <div className="flex gap-[10px]">
                            {DAYS_OF_WEEK.map(day => {
                                const isSelected = value.includes(day.key);
                                const toggleDay = () => {
                                    if (isSelected) {
                                        onChange(value.filter((d: string) => d !== day.key));
                                    } else {
                                        onChange([...value, day.key]);
                                    }
                                };
                                return (
                                    <div 
                                        key={day.key} 
                                        onClick={toggleDay}
                                        className={`w-[42px] h-[42px] rounded-full flex items-center justify-center text-sm font-medium cursor-pointer border transition-colors ${
                                            isSelected 
                                                ? 'border-primary text-primary' 
                                                : 'border-outline-variant text-foreground hover:border-outline-variant hover:text-foreground'
                                        }`}
                                    >
                                        {day.label[0]}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                />
                {errors.operatingDays && (
                    <span className="text-danger text-xs">{errors.operatingDays.message}</span>
                )}
            </div>

            {/* STATUS SECTION */}
            <div className="flex items-center justify-between w-full">
                <Typography type='body' className="font-bold text-primary text-sm">Status</Typography>
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-foreground">Active</span>
                    <Switch aria-label="Status" defaultSelected>
                        <Switch.Content>
                            <Switch.Control>
                                <Switch.Thumb />
                            </Switch.Control>
                        </Switch.Content>
                    </Switch>
                </div>
            </div>
            
        </form>
    );
};
