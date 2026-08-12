export interface SearchFlightsParams {
    departureAirportId: number | undefined;
    arrivalAirportId: number | undefined;
    date: string | undefined
}


interface Address {
    street?: string;
    postalCode: string
}

interface City {
    id: number;
    name: string;
    cityCode: string;
    countryName: string;
    countryCode: string;
    regionCode: string;
    timeZoneOffset: string;

}


interface GeoCode {
    latitude: number;
    longitude: number;
}


// Assuming you already have these types, or you can define them like this:
export type FlightStatus = 'SCHEDULED' | 'DELAYED' | 'DEPARTED' | 'ARRIVED' | 'CANCELLED'; // Adjust based on your backend enum



export interface AirportResponse {
    id: number;
    iataCode: string;
    name: string;
    country: string;
    detailedName: string;
    timeZone: string;
    address: Address | undefined;
    city: City;
    geoCode: GeoCode
}


export interface FlightInstanceResponse {
    id: number;
    flightId: number;
    flightNumber: string;

    airlineId: number;
    airlineName: string;
    airlineLogo: string;

    aircraftId: number;
    aircraftModal: string; // Note: You have 'aircraftModal' in Java, it might be a typo for 'aircraftModel'
    aircraftCode: string;

    departureAirport: AirportResponse;
    arrivalAirport: AirportResponse;

    departureDateTime: string; // LocalDateTime comes as an ISO string in JSON
    arrivalDateTime: string;

    formatedDuration: string;

    totalSeats: number;
    availableSeats: number;

    status: FlightStatus;

    economyPrice: number;
    businessPrice: number;
    firstClassPrice: number;

    minAdvanceBookingDays: number;
    maxAdvanceBookingDays: number;

    isActive: boolean;
}


// Auth related types begin
export type UserRole = 'ROLE_AIRLINE_OWNER' | 'ROLE_SYSTEM_ADMIN' | 'ROLE_USER';

export interface User {
    email: string;
    fullName: string;
    id: number;
    lastLogin: string;
    phone: string;
    role: UserRole
}

export interface AuthResponse {
    error?: string;
    jwt: string;
    message: string;
    title: string;
    user: User;
}


export interface RegisterUserInfo {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    role: UserRole;
}

// Auth related types end

export type AircraftStatus = 'ACTIVE' | 'INACTIVE' | 'RETIRED' | 'MAINTENANCE';

export interface AircraftResponse {
    id: number;
    code: string;
    manufacturer: string;
    seatingCapacity: number;
    economySeats: number;
    premiumEconomySeats: number;
    businessSeats: number;
    firstClassSeats: number;
    rangeKm: number;
    cruisingSpeedKmh: number;
    maxAltitudeFt: number;
    yearOfManufacture: number;
    registrationData: string; // LocalDate
    nextMaintenanceDate: string; // LocalDate
    status: AircraftStatus;
    isAvailable: boolean;
    model: string;

    airlineId: number;
    airlineName: string;
    airlineIataCode: string;

    currentAirportId: number;
    currentAirportCity: string;
    currentAirportCode: string;
    currentAirportName: string;

    totalSeats: number;
    requireMaintenance: boolean;
    isOperational: boolean;

    createdAt: string; // Instant
    updatedAt: string; // LocalDateTime
}

export interface AircraftRequest {
    code: string;
    model: string;
    manufacturer: string;
    seatingCapacity: number;
    economySeats?: number;
    premiumEconomySeats?: number;
    businessSeats?: number;
    firstClassSeats?: number;
    rangeKm?: number;
    cruisingSpeedKmh?: number;
    maxAltitudeFt?: number;
    yearOfManufacture?: number;
    registrationDate?: string; // LocalDate (YYYY-MM-DD)
    nextMaintenanceDate?: string; // LocalDate (YYYY-MM-DD)
    status: AircraftStatus;
    isAvailable: boolean;
    currentAirportId?: number;
}