import { z } from "zod";


export const flightsSchema = z.object({
     flightNumber: z.string().min(1, "Flight number is required"),
     airlineId: z.coerce.number({ invalid_type_error: "Airline is required" }).positive("Airline id must be positive").optional(),
     departureAirportId: z.coerce.number({ invalid_type_error: "Departure airport is required" }).min(1, "Departure airport is required"),
     arrivalAirportId: z.coerce.number({ invalid_type_error: "Arrival airport is required" }).min(1, "Arrival airport is required"),
     economyPrice: z.coerce.number({ invalid_type_error: "Economy seat price is required" }).positive("Economy seat price must be positive"),
     businessPrice: z.coerce.number({ invalid_type_error: "Business seat price is required" }).positive("Business seat price must be positive"),
     firstClassPrice: z.coerce.number({ invalid_type_error: "First class seat price is required" }).positive("First class seat price must be positive"),
     isOperational: z.boolean().default(true).optional()
})

export type FlightFormValues = z.infer<typeof flightsSchema>;