// src/api/scheduleApi.ts
import type { FlightScheduleRequest, FlightScheduleResponse, PageResponse } from "../types";
import apiClient from "./apiClient";

export const scheduleApi = {
     // Get all schedules for a specific route
     getSchedulesByFlightId: async (flightId: number): Promise<PageResponse<FlightScheduleResponse>> => {
          const response = await apiClient.get('/flight-schedules',
               {
                    params: {
                         flightId // This automatically appends ?flightId=123 to the URL
                    }
               }
          )
          return response.data;
     },

     // Create a new schedule
     createSchedule: async (data: FlightScheduleRequest): Promise<FlightScheduleResponse> => {
          const createResponse = await apiClient.post('/flight-schedules', data);
          return createResponse.data;
     },

     // Update an existing schedule
     updateSchedule: async (id: number, data: FlightScheduleRequest): Promise<FlightScheduleResponse> => {
          const updateResponse = await apiClient.put(`/flight-schedules/${id}`, data);
          return updateResponse.data;
     },

     // Delete (terminate) a schedule
     deleteSchedule: async (id: number): Promise<void> => {
          await apiClient.delete(`/flight-schedules/${id}`);
     }
};
