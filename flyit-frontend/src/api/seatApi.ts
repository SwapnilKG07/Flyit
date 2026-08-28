import type { FlightSeatResponse } from "../types";
import { publicClient } from "./publicClient"

export const seatApi = {
     getSeatMap: async (flightInstanceId: number): Promise<FlightSeatResponse[]> => {
          const response = await publicClient.get(`/seats/flight/${flightInstanceId}/seat-map`);
          return response.data;
     }
}