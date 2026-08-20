import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input, Label, TextField, Typography } from '@heroui/react';
import { useCreateInstance } from '../hooks/instanceOperations';

const instanceSchema = z.object({
    departureDateTime: z.string().min(1, 'Departure date-time is required'),
    arrivalDateTime: z.string().min(1, 'Arrival date-time is required'),
});

type InstanceFormData = z.infer<typeof instanceSchema>;

interface InstanceFormProps {
    flightId: number;
    onSubmit: (needRefresh: boolean) => void;
    setIsSubmitting: (isSubmitting: boolean) => void;
}

export const InstanceForm: React.FC<InstanceFormProps> = ({ flightId, onSubmit, setIsSubmitting }) => {
    const { createInstance } = useCreateInstance();

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting: isFormSubmitting },
    } = useForm<InstanceFormData>({
        resolver: zodResolver(instanceSchema),
        defaultValues: {
            departureDateTime: '',
            arrivalDateTime: '',
        }
    });

    // Sync form submission state to parent Drawer for the Save button
    useEffect(() => {
        setIsSubmitting(isFormSubmitting);
    }, [isFormSubmitting, setIsSubmitting]);

    const submitHandler = async (data: InstanceFormData) => {
        try {
            await createInstance({
                flightId,
                departureDateTime: data.departureDateTime,
                arrivalDateTime: data.arrivalDateTime,
                totalSeats: 1, // Bypass backend @Positive validation; service will override to 0
                scheduleId: -1, // Bypass NOT NULL DB constraint for manual instances
                status: 'SCHEDULED'
            });
            onSubmit(true); // close drawer and trigger refresh
        } catch (error) {
            console.error("Failed to create instance:", error);
            // Error handling can be enhanced here (e.g., toast notification)
        }
    };

    return (
        <form id="instance-form" onSubmit={handleSubmit(submitHandler)} className="flex flex-col gap-6 py-4">
            
            <div className="flex flex-col gap-4">
                <Typography type="h4" className="text-foreground border-b border-outline-variant pb-2">
                    Timings
                </Typography>
                
                <Controller
                    name="departureDateTime"
                    control={control}
                    render={({ field }) => (
                        <TextField 
                            isInvalid={!!errors.departureDateTime} 
                            className="flex flex-col gap-1"
                        >
                            <Label className="text-foreground font-medium mb-1.5 block">Departure Date & Time</Label>
                            <Input 
                                {...field} 
                                type="datetime-local" 
                                variant="secondary" 
                                className="rounded-md" 
                            />
                            {errors.departureDateTime && <span className="text-red-500 text-xs">{errors.departureDateTime.message}</span>}
                        </TextField>
                    )}
                />

                <Controller
                    name="arrivalDateTime"
                    control={control}
                    render={({ field }) => (
                        <TextField 
                            isInvalid={!!errors.arrivalDateTime} 
                            className="flex flex-col gap-1"
                        >
                            <Label className="text-foreground font-medium mb-1.5 block">Arrival Date & Time</Label>
                            <Input 
                                {...field} 
                                type="datetime-local" 
                                variant="secondary" 
                                className="rounded-md" 
                            />
                            {errors.arrivalDateTime && <span className="text-red-500 text-xs">{errors.arrivalDateTime.message}</span>}
                        </TextField>
                    )}
                />
            </div>
        </form>
    );
};
