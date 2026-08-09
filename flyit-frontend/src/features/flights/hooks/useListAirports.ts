import { useEffect, useState } from "react";
import axios from "axios";
import { airportsApi } from "../../../api/airportsApi";

export const useListAirports = () => {
     const [airports, setAirports] = useState<any[]>([])
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState<string | null>();

     useEffect(() => {
          const listAirports = async () => {
               setLoading(true);
               try {
                    const response = await airportsApi.listAirports();
                    setAirports(response);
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
                    console.error("Fetch products failed:", error);
               } finally {
                    setLoading(false);
               }
          }
          listAirports();
     }, [])

     return { airports, loading, error };
}