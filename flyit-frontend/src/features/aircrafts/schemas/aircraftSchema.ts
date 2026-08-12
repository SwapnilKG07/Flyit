import { z } from "zod";

export const aircraftSchema = z.object({
     code: z.string().min(1, "Aircraft code is required"),

     model: z.string().min(1, "Aircraft model is required"),

     manufacturer: z.string().min(1, "Aircraft manufacturer is required"),

     seatingCapacity: z.coerce.number().positive("Seating capacity must be positive"),

     // Note: z.coerce.number() turns empty strings into 0. 
     // If the backend strictly requires > 0 (@Positive), we use .min(0) and .optional() 
     // so the user can leave them blank if the plane doesn't have that class.
     economySeats: z.coerce.number().nonnegative("Economy seats must be positive").optional(),

     premiumEconomySeats: z.coerce.number().nonnegative("Premium economy seats must be positive").optional(),

     businessSeats: z.coerce.number().nonnegative("Business seats must be positive").optional(),

     firstClassSeats: z.coerce.number().nonnegative("First class seats must be positive").optional(),

     rangeKm: z.coerce.number().positive("Range must be positive").optional(),

     cruisingSpeedKmh: z.coerce.number().positive("Cruising speed must be positive").optional(),

     maxAltitudeFt: z.coerce.number().positive("Maximum altitude must be positive").optional(),

     yearOfManufacture: z.coerce.number().positive("Year of manufacture must be positive").optional(),

     // Dates are captured as strings (YYYY-MM-DD) from date pickers
     registrationDate: z.string().optional(),

     nextMaintenanceDate: z.string().optional(),

     status: z.enum(["ACTIVE", "INACTIVE", "RETIRED", "MAINTENANCE"], {
          errorMap: () => ({ message: "Status is required" }),
     }),

     isAvailable: z.boolean({
          required_error: "Availability status is required",
     }),

     currentAirportId: z.coerce.number().min(1, "Please select the current airport location"),
});

// Automatically generate the TypeScript type from the schema
export type AircraftFormValues = z.infer<typeof aircraftSchema>;