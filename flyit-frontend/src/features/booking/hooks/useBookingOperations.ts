import { useCallback, useEffect, useState } from "react";
import { type FlightSeatResponse, type FlightInstanceResponse, type BookingResponse } from "../../../types";
import { instanceApi } from "../../../api/instanceApi";
import { bookingApi } from "../../../api/bookingApi";
import axios from "axios";
import { seatApi } from "../../../api/seatApi";


export const useGetFlightInstanceById = (instanceId: number | null) => {
     const [instance, setInstance] = useState<FlightInstanceResponse | null>(null);
     const [loading, setLoading] = useState<boolean>(true);
     const [error, setError] = useState<string | null>(null);

     const fetchInstance = useCallback(async () => {
          if (!instanceId) {
               setLoading(false);
               return;
          }
          try {
               setLoading(true);
               setError(null);
               const responseInstance = await instanceApi.getInstanceById(instanceId);
               setInstance(responseInstance);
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

          } finally {
               setLoading(false);
          }
     }, [instanceId]);

     useEffect(() => {
          fetchInstance();
     }, [fetchInstance]);

     return { instance, loading, error, refetch: fetchInstance };
}


export const useGetSeatMap = (flightInstanceId?: number) => {
     const [seatMap, setSeatMap] = useState<FlightSeatResponse[]>();
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState<string>();

     const fetchSeatMap = useCallback(
          async () => {
               if (!flightInstanceId) return;
               try {
                    setLoading(true);
                    setError(undefined);
                    const data = await seatApi.getSeatMap(flightInstanceId);
                    setSeatMap(data);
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
               } finally {
                    setLoading(false);
               }
          },
          [flightInstanceId]);

     useEffect(() => {
          fetchSeatMap();
     }, [fetchSeatMap]);

     return { seatMap, loading, error, refetch: fetchSeatMap };
}

export const useGetMyBookings = () => {
     const [bookings, setBookings] = useState<BookingResponse[]>([]);
     const [loading, setLoading] = useState<boolean>(true);
     const [error, setError] = useState<string | null>(null);

     const fetchBookings = useCallback(async () => {
          setLoading(true);
          setError(null);
          try {
               const data = await bookingApi.getMyBookings();
               setBookings(data || []);
          } catch (error) {
               if (axios.isAxiosError(error)) {
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message;
                    setError(typeof serverMessage === 'string' ? serverMessage : fallbackMessage);
               } else {
                    const genericError = error as Error;
                    setError(genericError.message || "An unexpected error occurred.");
               }
          } finally {
               setLoading(false);
          }
     }, []);

     useEffect(() => {
          fetchBookings();
     }, [fetchBookings]);

     return { bookings, loading, error, refetch: fetchBookings };
};


export const useCancelBooking = () => {
     const [cancelling, setCancelling] = useState(false);

     const cancel = async (id: number) => {
          setCancelling(true);
          try {
               const updated = await bookingApi.cancelBooking(id);
               return updated;
          } finally {
               setCancelling(false);
          }
     };

     const cancelByReference = async (bookingReference: string, lastName?: string) => {
          setCancelling(true);
          try {
               const updated = await bookingApi.cancelBookingByReference(bookingReference, lastName);
               return updated;
          } finally {
               setCancelling(false);
          }
     };

     return { cancel, cancelByReference, cancelling };
};
