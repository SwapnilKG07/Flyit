import { useEffect, useState } from "react"
import { aircraftsApi } from "../../../api/aircraftsApi";
import { type AircraftRequest, type AircraftResponse } from "../../../types";
import axios from "axios";


export const useListAircrafts = () => {
     const [aircrafts, setAircrafts] = useState<AircraftResponse[]>();
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState<string>();

     useEffect(() => {
          const fetchAircrafts = async () => {
               setLoading(true);
               try {
                    const data = await aircraftsApi.listAircrafts();
                    setAircrafts(data);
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
          fetchAircrafts();
     }, [])

     return { error, loading, aircrafts }

}


export const useCreateAircraft = () => {

     const execute = async (aircraftRequest: AircraftRequest) => {
          try {
               const data = await aircraftsApi.createAircraft(aircraftRequest);
               return { data, success: true, error: undefined }

          } catch (error) {
               if (axios.isAxiosError(error)) {
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message;
                    const finalError = typeof serverMessage === 'string' ? serverMessage : fallbackMessage;

                    return { success: false, error: finalError };
               } else {
                    return { success: false, error: "Unexpected error while logging you in." };
               }
          }

     }
     return { execute };
}


export const useUpdateAircraft = () => {
     const execute = async (id: number, aircraftRequest: AircraftRequest) => {
          try {
               const data = await aircraftsApi.updateAircraft(id, aircraftRequest);
               return { data, success: true, error: undefined };
          } catch (error) {
               if (axios.isAxiosError(error)) {
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message;
                    const finalError = typeof serverMessage === 'string' ? serverMessage : fallbackMessage;

                    return { success: false, error: finalError };
               } else {
                    return { success: false, error: "Unexpected error while updating aircraft." };
               }
          }
     }
     return { execute };
}