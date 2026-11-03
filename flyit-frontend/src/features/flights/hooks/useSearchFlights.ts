import { useEffect, useState, useCallback } from "react";
import type { FlightInstanceResponse, SearchFlightsParams } from "../../../types";
import { flightApi } from "../../../api/flightApi";
import axios from "axios";

export const useSearchFlights = (searchFields: SearchFlightsParams) => {
    const [flightsSearchResponse, setFlightsSearchResponse] = useState<FlightInstanceResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>();

    const searchFlights = useCallback(async () => {
        if (!searchFields.departureAirportId || !searchFields.arrivalAirportId || !searchFields.date) {
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const response = await flightApi.getFlights(searchFields);
            setFlightsSearchResponse(response ?? []);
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
            console.error("Fetch flights failed:", error);
        } finally {
            setLoading(false);
        }
    }, [searchFields.departureAirportId, searchFields.arrivalAirportId, searchFields.date]);

    useEffect(() => {
        searchFlights();
    }, [searchFlights]);
    
    return { flightsSearchResponse, loading, error, refetch: searchFlights };
};