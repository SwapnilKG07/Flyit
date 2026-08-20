import { z } from 'zod';

export const scheduleSchema = z.object({
    departureTime: z.string().min(1, 'Departure time is required'),
    arrivalTime: z.string().min(1, 'Arrival time is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    operatingDays: z.array(z.string()).min(1, 'Select at least one operating day'),
}).refine(data => {
    if (data.startDate && data.endDate) {
        return new Date(data.startDate) <= new Date(data.endDate);
    }
    return true;
}, {
    message: "End date cannot be before start date",
    path: ["endDate"]
});

export type ScheduleFormValues = z.infer<typeof scheduleSchema>;
