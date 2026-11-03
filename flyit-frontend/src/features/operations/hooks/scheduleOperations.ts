import { useCallback, useEffect, useState } from "react";
import type { FlightScheduleRequest, FlightScheduleResponse, PageResponse } from "../../../types";
import { scheduleApi } from "../../../api/scheduleApi";
import axios from "axios";

export const useGetSchedulesByFlightId = (flightId: number | undefined) => {
     const [schedules, setSchedules] = useState<PageResponse<FlightScheduleResponse>>();
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState<string>();

     const getSchedulesByFlightId = useCallback(
          async () => {
               if (!flightId) return;
                try {
                    setLoading(true);
                    const schedulesData: any = await scheduleApi.getSchedulesByFlightId(flightId);
                    
                    // The backend API currently returns all schedules for the airline. 
                    // We must filter it locally by flightId.
                    const scheduleList = Array.isArray(schedulesData) ? schedulesData : (schedulesData.content || []);
                    const filtered = scheduleList.filter((s: any) => s.flightId === flightId);
                    
                    if (Array.isArray(schedulesData)) {
                        setSchedules(filtered as any);
                    } else {
                        setSchedules({ ...schedulesData, content: filtered });
                    }
               } catch (error) {
                    if (axios.isAxiosError(error)) {
                         const serverMessage = error.response?.data?.message || error.response?.data;
                         const fallbackMessage = error.message;
                         const finalError = typeof serverMessage === 'string' ? serverMessage : fallbackMessage;
                         setError(finalError);
                    } else {
                         const genericError = error as Error;
                         setError(genericError.message || "An unexpected error occurred.");
                    }
                    console.error("Failed to fetch flight schedule:", error);
               } finally {
                    setLoading(false);
               }
          },
          [flightId],
     );

     useEffect(() => {
          getSchedulesByFlightId();
     }, [getSchedulesByFlightId]);

     return { schedules, loading, error, refetch: getSchedulesByFlightId };
};

export const useCreateSchedule = () => {
     const createSchedule = async (flightScheduleRequest: FlightScheduleRequest) => {
          try {
               const createScheduleResponse = await scheduleApi.createSchedule(flightScheduleRequest);
               return { data: createScheduleResponse, success: true, error: undefined };
          } catch (error) {
               if (axios.isAxiosError(error)) {
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message;
                    const finalError = typeof serverMessage === 'string' ? serverMessage : fallbackMessage;
                    return { success: false, error: finalError };
               } else {
                    return { success: false, error: "Unexpected error while creating schedule." };
               }
          }
     };
     return createSchedule;
};

export const useUpdateSchedule = () => {
     const updateSchedule = async (id: number, flightScheduleRequest: FlightScheduleRequest) => {
          try {
               const updateScheduleResponse = await scheduleApi.updateSchedule(id, flightScheduleRequest);
               return { data: updateScheduleResponse, success: true, error: undefined };
          } catch (error) {
               if (axios.isAxiosError(error)) {
                    const serverMessage = error.response?.data?.message || error.response?.data;
                    const fallbackMessage = error.message;
                    const finalError = typeof serverMessage === 'string' ? serverMessage : fallbackMessage;
                    return { success: false, error: finalError };
               } else {
                    return { success: false, error: "Unexpected error while updating schedule." };
               }
          }
     };
     return updateSchedule;
};

export const useDeleteSchedule = () => {
     const [isDeleting, setIsDeleting] = useState(false);

     const deleteSchedule = async (id: number) => {
          try {
               setIsDeleting(true);
               await scheduleApi.deleteSchedule(id);
               return { success: true };
          } catch (error) {
               console.error("Failed to terminate schedule", error);
               return { success: false, error: "Failed to terminate schedule." };
          } finally {
               setIsDeleting(false);
          }
     };

     return { deleteSchedule, isDeleting };
};
