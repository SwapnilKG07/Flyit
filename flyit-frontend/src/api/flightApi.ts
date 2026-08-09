import type { FlightInstanceResponse, SearchFlightsParams } from "../types";
import apiClient from "./apiClient";

export const flightApi={
    //   getAllAirports: async (): Promise<Airport[]> => {
    //     const response = await apiClient.get('/airports');
    //     return response.data;
    // },
    getFlights:async(searchFlight:SearchFlightsParams):Promise<FlightInstanceResponse[]> =>{
        const response=await apiClient.get('/flight-instance/search',
            {params:{departureAirportId:searchFlight.departureAirportId,arrivalAirportId:searchFlight.arrivalAirportId,onDate:searchFlight.date}}
        )
        return response.data.content;
    }
}