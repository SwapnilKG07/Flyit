import apiClient from './apiClient';
import { publicClient } from './publicClient';
import type { BookingRequest, BookingResponse } from '../types';

export const bookingApi = {
    confirmBooking: async (request: BookingRequest): Promise<BookingResponse> => {
        const response = await apiClient.post<BookingResponse>('/bookings/confirm', request);
        return response.data;
    },

    getMyBookings: async (): Promise<BookingResponse[]> => {
        const response = await apiClient.get<BookingResponse[]>('/bookings/my-bookings');
        return response.data;
    },

    getBookingById: async (id: number): Promise<BookingResponse> => {
        const response = await apiClient.get<BookingResponse>(`/bookings/${id}`);
        return response.data;
    },

    getBookingByReference: async (bookingReference: string): Promise<BookingResponse> => {
        const response = await publicClient.get<BookingResponse>(`/bookings/reference/${bookingReference.trim()}`);
        return response.data;
    }
};
