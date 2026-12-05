import apiClient from './apiClient';
import { publicClient } from './publicClient';
import type { BookingRequest, BookingResponse, PaymentOrderRequest, PaymentOrderResponse } from '../types';

export const bookingApi = {
    createPaymentOrder: async (request: PaymentOrderRequest): Promise<PaymentOrderResponse> => {
        const response = await apiClient.post<PaymentOrderResponse>('/bookings/payment/create-order', request);
        return response.data;
    },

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
    },

    cancelBooking: async (id: number): Promise<BookingResponse> => {
        const response = await apiClient.put<BookingResponse>(`/bookings/${id}/cancel`);
        return response.data;
    },

    cancelBookingByReference: async (bookingReference: string, lastName?: string): Promise<BookingResponse> => {
        const response = await publicClient.put<BookingResponse>(`/bookings/reference/${bookingReference.trim()}/cancel`, null, {
            params: lastName ? { lastName: lastName.trim() } : {}
        });
        return response.data;
    },

    holdSeat: async (flightInstanceId: number, seatId: number): Promise<string> => {
        const response = await apiClient.post<string>('/bookings/hold', {
            flightInstanceId,
            seatId
        });
        return response.data;
    },

    releaseSeatHold: async (flightInstanceId: number, seatId: number): Promise<string> => {
        const response = await apiClient.delete<string>('/bookings/hold', {
            params: { flightInstanceId, seatId }
        });
        return response.data;
    },

    getRecentBookings: async (airlineId?: number): Promise<BookingResponse[]> => {
        const response = await apiClient.get<BookingResponse[]>('/bookings/recent', {
            params: airlineId ? { airlineId } : {}
        });
        return response.data;
    },

        getHeldSeats: async (flightInstanceId: number): Promise<number[]> => {
        try {
            const response = await apiClient.get<number[]>(`/bookings/holds/${flightInstanceId}`);
            return response.data || [];
        } catch {
            return [];
        }
    },
    getBookingStats: async (airlineId?: number): Promise<{ totalRevenue: number; activeBookings: number; totalBookings: number }> => {
        const response = await apiClient.get<{ totalRevenue: number; activeBookings: number; totalBookings: number }>('/bookings/stats', {
            params: airlineId ? { airlineId } : {}
        });
        return response.data;
    }
};
