import { useCallback, useEffect, useState } from "react"
import { flightApi } from "../../../api/flightApi";
import axios from "axios";
import type { FlightRequest, FlightResponse, PageResponse } from "../../../types";

export const useListFlightRoutes = () => {
     const [flightsRoutes, setFlightsRoutes] = useState<PageResponse<FlightResponse>>();
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState<string>()

     const getFlightsRoutes = useCallback(async () => {
          setLoading(true);
          try {
               const data = await flightApi.getFlightsByAirline();
               setFlightsRoutes(data);
          } catch (error) {
               if (axios.isAxiosError(error)) {
                    // Safe access to server response errors (e.g., 400, 404, 500)
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message; // e.g., "Network Error" or "Request failed with status code 404"

                    // Set the error to the server's message if it exists, otherwise use fallback
                    setError(typeof serverMessage === 'string' ? serverMessage : fallbackMessage);
               } else {
                    // Handles standard JavaScript errors (e.g., code crash, syntax issues)
                    const genericError = error as Error;
                    setError(genericError.message || "An unexpected error occurred.");
               }
               console.error("Failed to fetch flights routes:", error);
          } finally {
               setLoading(false);
          }
     }, []);

     useEffect(() => {
          getFlightsRoutes();
     }, [getFlightsRoutes])

     return { flightsRoutes, loading, error, refetch: getFlightsRoutes };
}

export const useGetFlightById = (id: number | undefined) => {
     const [flightResponse, setFlightResponse] = useState<FlightResponse>();
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState<string>();

     const getFlightById = useCallback(async () => {
          if (!id) {
               return;
          }

          setLoading(true);
          try {
               const flightData = await flightApi.getFlightById(id);
               setFlightResponse(flightData);

          } catch (error) {
               if (axios.isAxiosError(error)) {
                    // Safe access to server response errors (e.g., 400, 404, 500)
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message; // e.g., "Network Error" or "Request failed with status code 404"

                    // Set the error to the server's message if it exists, otherwise use fallback
                    setError(typeof serverMessage === 'string' ? serverMessage : fallbackMessage);
               } else {
                    // Handles standard JavaScript errors (e.g., code crash, syntax issues)
                    const genericError = error as Error;
                    setError(genericError.message || "An unexpected error occurred.");
               }
               console.error("Failed to fetch flight details:", error);
          } finally {
               setLoading(false);
          }
     }, [])
     useEffect(() => {
          getFlightById()
     }, [])

     return { flightResponse, loading, error, refetch: getFlightById }

}
export const useCreateFlight = () => {
     const createFlight = async (createFlightData: FlightRequest) => {
          try {
               const createFlightResponse = await flightApi.createFlight(createFlightData);
               return { data: createFlightResponse, success: true, error: undefined }
          } catch (error) {
               if (axios.isAxiosError(error)) {
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message;
                    const finalError = typeof serverMessage === 'string' ? serverMessage : fallbackMessage;

                    return { success: false, error: finalError };
               } else {
                    return { success: false, error: "Unexpected error while creating flight." };
               }
          }
     }
     return { createFlight }
}

export const useUpdateFlight = () => {
     const updateFlight = async (id: number, updateFlightData: FlightRequest) => {
          try {
               const updateFlightResponse = await flightApi.updateFlight(id, updateFlightData);
               return { data: updateFlightResponse, success: true, error: undefined }
          } catch (error) {
               if (axios.isAxiosError(error)) {
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message;
                    const finalError = typeof serverMessage === 'string' ? serverMessage : fallbackMessage;

                    return { success: false, error: finalError };
               } else {
                    return { success: false, error: "Unexpected error while updating flight." };
               }
          }
     }
     return { updateFlight }
}
