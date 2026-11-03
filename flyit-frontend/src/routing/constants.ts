export const ROUTES = {
    HOME: "/",
    SEARCH_FLIGHTS: "/search-flights",
    LOGIN: "/login",
    SIGNUP: "/signup",

    OWNER_DASHBOARD: "/admin/dashboard",
    AIRCRAFT_MANAGEMENT: "/admin/aircrafts",
    AIRLINE_DETAILS: "/admin/airline-details",
    AIRLINE_OPERATIONS: "/admin/airline-operations",

    FLIGHT_DETAILS: "/admin/airline-operations/:id",

    //Booking
    BOOK_FLIGHT: '/book/:flightInstanceId',
    MY_BOOKINGS: '/my-bookings',
    MANAGE_BOOKING: '/manage-booking',
    PROFILE: '/profile',

    // System Admin
    SYSTEM_ADMIN: '/system/airlines',
    LOCATIONS_MANAGEMENT: '/system/locations',
}