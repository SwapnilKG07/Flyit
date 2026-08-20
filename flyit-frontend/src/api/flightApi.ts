import type { FlightInstanceResponse, SearchFlightsParams, FlightRequest, FlightResponse, PageResponse } from "../types";
import apiClient from "./apiClient";

export const flightApi = {
    //   getAllAirports: async (): Promise<Airport[]> => {
    //     const response = await apiClient.get('/airports');
    //     return response.data;
    // },
    getFlights: async (searchFlight: SearchFlightsParams): Promise<FlightInstanceResponse[]> => {
        const response = await apiClient.get('/flight-instance/search',
            { params: { departureAirportId: searchFlight.departureAirportId, arrivalAirportId: searchFlight.arrivalAirportId, onDate: searchFlight.date } }
        )
        return response.data.content;
    },

    // Flight Management (Admin)
    getFlightsByAirline: async (page: number = 0, size: number = 10, departureAirportId?: number, arrivalAirportId?: number): Promise<PageResponse<FlightResponse>> => {
        const response = await apiClient.get<PageResponse<FlightResponse>>('/flights/airline', {
            params: {
                page,
                size,
                departureAirportId,
                arrivalAirportId
            }
        });
        return response.data; // Note: returns a Page<FlightResponse>
    },

    getFlightById: async (id: number): Promise<FlightResponse> => {
        const response = await apiClient.get<FlightResponse>(`/flights/${id}`);
        return response.data;
    },

    createFlight: async (flightRequest: FlightRequest): Promise<FlightResponse> => {
        const response = await apiClient.post('/flights', flightRequest);
        return response.data;
    },

    updateFlight: async (id: number, flightRequest: FlightRequest): Promise<FlightResponse> => {
        const response = await apiClient.put(`/flights/${id}`, flightRequest);
        return response.data;
    },

    deleteFlight: async (id: number): Promise<void> => {
        await apiClient.delete(`/flights/${id}`);
    }
}