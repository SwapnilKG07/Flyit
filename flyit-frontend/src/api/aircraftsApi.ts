import type { AircraftRequest, AircraftResponse } from "../types";
import apiClient from "./apiClient";

export const aircraftsApi = {
     listAircrafts: async (): Promise<AircraftResponse[]> => {
          const response = await apiClient.get('/aircrafts');
          return response.data;
     },
     createAircraft: async (aircraftRequest: AircraftRequest): Promise<AircraftResponse> => {
          const response = await apiClient.post('/aircrafts', aircraftRequest);
          return response.data;
     },
     // Add this method:
     updateAircraft: async (id: number, aircraftRequest: AircraftRequest): Promise<AircraftResponse> => {
          const response = await apiClient.put(`/aircrafts/${id}`, aircraftRequest);
          return response.data;
     }
}