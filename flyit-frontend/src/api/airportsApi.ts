import type { AirportResponse } from "../types";
import apiClient from "./apiClient";

export const airportsApi = {
     //   getAllAirports: async (): Promise<Airport[]> => {
     //     const response = await apiClient.get('/airports');
     //     return response.data;
     // },
     listAirports: async (): Promise<AirportResponse[]> => {
          const response = await apiClient.get('/airports')
          return response.data;
     }
}