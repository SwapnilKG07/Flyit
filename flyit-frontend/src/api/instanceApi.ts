import apiClient from "./apiClient";
import type { FlightInstanceResponse, PageResponse, FlightInstanceRequest } from "../types";

export const instanceApi = {
    getInstancesByAirline: async (
        page: number = 0,
        size: number = 10,
        flightId?: number,
        onDate?: string,
        upcomingOnly?: boolean
    ): Promise<PageResponse<FlightInstanceResponse>> => {
        const response = await apiClient.get<PageResponse<FlightInstanceResponse>>(`/flight-instance/airline`, {
            params: {
                page,
                size,
                flightId,
                onDate: onDate || undefined,
                upcomingOnly: upcomingOnly !== undefined ? upcomingOnly : undefined
            }
        });
        return response.data;
    },

    createInstance: async (data: FlightInstanceRequest): Promise<FlightInstanceResponse> => {
        const response = await apiClient.post<FlightInstanceResponse>(`/flight-instance`, data);
        return response.data;
    },

    getInstanceById: async (instanceId: number): Promise<FlightInstanceResponse> => {
        const response = await apiClient.get(`/flight-instance/${instanceId}`);
        return response.data
    },
    assignAircraft: async (instanceId: number, aircraftId: number): Promise<FlightInstanceResponse> => {
        const response = await apiClient.patch(`/flight-instance/${instanceId}/aircraft/${aircraftId}`, {});
        return response.data;
    },

    cancelInstance: async (instanceId: number): Promise<void> => {
        await apiClient.delete(`/flight-instance/${instanceId}`);
    }
};
