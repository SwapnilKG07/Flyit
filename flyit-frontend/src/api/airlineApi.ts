import apiClient from './apiClient';
import type { AirlineResponse, AirlineStatus } from '../types';

export interface PagedAirlineResponse {
    content: AirlineResponse[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export const getAllAirlines = async (page = 0, size = 10): Promise<PagedAirlineResponse> => {
    const res = await apiClient.get<PagedAirlineResponse>('/airline', {
        params: { page, size, sort: 'createdAt,desc' },
    });
    return res.data;
};

export const changeAirlineStatus = async (
    id: number,
    action: 'approve' | 'suspend' | 'ban'
): Promise<AirlineResponse> => {
    const res = await apiClient.post<AirlineResponse>(`/airline/${id}/${action}`);
    return res.data;
};

export const getStatusLabel = (status: AirlineStatus) => {
    switch (status) {
        case 'ACTIVE':   return 'Active';
        case 'INACTIVE': return 'Suspended';
        case 'BANNED':   return 'Banned';
    }
};

export const getMyAirline = async (): Promise<AirlineResponse> => {
    const res = await apiClient.get<AirlineResponse>('/airline/admin');
    return res.data;
};

export const createMyAirline = async (data: any): Promise<AirlineResponse> => {
    const res = await apiClient.post<AirlineResponse>('/airline', data);
    return res.data;
};

export const updateMyAirline = async (data: any): Promise<AirlineResponse> => {
    const res = await apiClient.put<AirlineResponse>('/airline', data);
    return res.data;
};
