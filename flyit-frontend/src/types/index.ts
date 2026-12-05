export interface SearchFlightsParams {
    departureAirportId: number | undefined;
    arrivalAirportId: number | undefined;
    date: string | undefined
}

// Standard Spring Boot Pagination Wrapper
export interface PageResponse<T> {
    content: T[];
    empty: boolean;
    first: boolean;
    last: boolean;
    number: number;
    numberOfElements: number;
    size: number;
    totalElements: number;
    totalPages: number;
    pageable: {
        offset: number;
        pageNumber: number;
        pageSize: number;
        paged: boolean;
        unpaged: boolean;
    };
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
export type FlightStatus = 'SCHEDULED' | 'BOARDING' | 'DEPARTED' | 'IN_AIR' | 'DIVERTED' | 'LANDED' | 'ARRIVED' | 'COMPLETED' | 'DELAYED' | 'CANCELLED';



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

    dynamicEconomyPrice?: number;
    dynamicBusinessPrice?: number;
    dynamicFirstClassPrice?: number;
    isSurgeActive?: boolean;
    surgeReason?: string;

    minAdvanceBookingDays: number;
    maxAdvanceBookingDays: number;

    isActive: boolean;
}

export type AirlineStatus = 'ACTIVE' | 'INACTIVE' | 'BANNED';

export interface AirlineSupport {
    email?: string;
    phone?: string;
    hours?: string;
}

export interface AirlineResponse {
    Id: number;         // Note: backend uses capital 'Id'
    id?: number;        // Some responses may use lowercase
    name: string;
    iataCode: string;
    icaoCode?: string;
    alias?: string;
    logoUrl?: string;
    website?: string;
    status: AirlineStatus;
    alliance?: string;
    headquarterCityId?: number;
    ownerId?: number;
    updatedById?: number;
    support?: AirlineSupport;
    createdAt?: string;
    updatedAt?: string;
}

export interface AirlineRequest {
    name: string;
    iataCode: string;
    icaoCode: string;
    alias?: string;
    logoUrl?: string;
    website?: string;
    status?: AirlineStatus;
    alliance?: string;
    headquarterCityId?: number;
    supportEmail?: string;
    supportPhone?: string;
    supportHours?: string;
}

export interface BookingStats {
    totalRevenue: number;
    activeBookings: number;
    totalBookings: number;
}

export interface FlightResponse {
    id: number;
    flightNumber: string;
    airline: AirlineResponse;
    departureAirport: AirportResponse;
    arrivalAirport: AirportResponse;
    isOperational: boolean;
    economyPrice: number;
    businessPrice: number;
    firstClassPrice: number;
    createdAt: string;
    updatedAt: string;
}

export interface FlightRequest {
    flightNumber: string;
    airlineId?: number;
    departureAirportId: number;
    arrivalAirportId: number;
    economyPrice: number;
    businessPrice: number;
    firstClassPrice: number;
    isOperational: boolean;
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
    registrationDate?: string;
    registrationData?: string;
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

// ==========================================
// SCHEDULE & INSTANCE TYPES
// ==========================================

export interface FlightScheduleRequest {
    flightId: number;
    departureTime: string;
    arrivalTime: string;
    operatingDays: string[];
    startDate: string;
    endDate: string;
}

export interface FlightScheduleResponse {
    id: number;
    flightId: number;
    flightNumber: string;
    departureTime: string;
    arrivalTime: string;
    operatingDays: string[];
    startDate: string;
    endDate: string;
    isActive: boolean;
    departureAirport: any; // Using any for brevity or can map to AirportResponse if defined
    arrivalAirport: any;
}

export interface FlightInstanceRequest {
    flightId: number;
    scheduleId?: number;
    departureAirportId?: number;
    arrivalAirportId?: number;
    aircraftId?: number;
    departureDateTime: string; // ISO string
    arrivalDateTime: string; // ISO string
    totalSeats: number;
    availableSeats?: number;
    status?: FlightStatus;
    minAdvancedBookingDays?: number;
    maxAdvancedBookingDays?: number;
    isActive?: boolean;
}

export type FlightInstanceStatus = 'SCHEDULED' | 'BOARDING' | 'IN_FLIGHT' | 'LANDED' | 'DELAYED' | 'CANCELLED';

export interface FlightSeatResponse {
    id: number;
    flightInstanceId: number;
    seatCode: string;
    cabinClass: "ECONOMY" | "BUSINESS" | "FIRST";
    priceMultiplier: number;
    isAvailable: boolean;
    isExitRow: boolean;
    hasExtraLegroom: boolean;
    isWindow: boolean;
    isAisle: boolean;
}

export interface PassengerRequest {
    firstName: string;
    lastName: string;
    gender: "MALE" | "FEMALE";
    age?: string | number; // Adding age as requested
    documentNumber?: string; // Notice the "?" makes it optional in TypeScript!
    seatId: number | null; // For now, we will just send 0 or null if they haven't picked a seat yet!
    seatCode?: string;
}

export interface PaymentOrderRequest {
    flightInstanceId: number;
    seatClass: "ECONOMY" | "BUSINESS" | "FIRST";
    passengerCount: number;
    ancillaryPrice?: number;
}

export interface PaymentOrderResponse {
    orderId: string;
    amountInPaise: number;
    currency: string;
    keyId: string;
}

export interface BookingRequest {
    flightInstanceId: number;
    seatClass: "ECONOMY" | "BUSINESS" | "FIRST";
    passengers: PassengerRequest[];
    ancillaryPrice?: number;
    paymentMethod?: string;
    paymentTransactionId?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
}

export interface PassengerResponse {
    id: number;
    firstName: string;
    lastName: string;
    gender: "MALE" | "FEMALE";
    age?: number;
    documentNumber?: string;
    seatId: number;
    seatCode?: string;
}

export interface BookingResponse {
    id: number;
    bookingReference: string;
    userId: number;
    airlineId?: number;
    flightInstanceId: number;
    seatClass: "ECONOMY" | "BUSINESS" | "FIRST";
    totalPrice: number;
    status: string;
    paymentMethod?: string;
    paymentOrderId?: string;
    paymentTransactionId?: string;
    paymentStatus?: string;
    passengers: PassengerResponse[];
    flightInstance?: FlightInstanceResponse;
}

