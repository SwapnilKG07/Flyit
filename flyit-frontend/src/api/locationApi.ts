import apiClient from './apiClient';
import type { PageResponse, AirportResponse } from '../types';

// ─── City Types ───────────────────────────────────────────────────────────────
export interface CityResponse {
    id: number;
    name: string;
    cityCode: string;
    countryCode: string;
    countryName: string;
    regionCode?: string;
    timeZoneOffset?: string;
}

export interface CityRequest {
    name: string;
    cityCode: string;
    countryCode: string;
    countryName: string;
    regionCode?: string;
    timeZoneOffset?: string;
}

// ─── Airport Types ────────────────────────────────────────────────────────────
export interface AirportRequest {
    name: string;
    iataCode: string;
    cityId: number;
    address?: { street?: string; postalCode?: string };
    geoCode?: { latitude?: number; longitude?: number };
}

// ─── City API ─────────────────────────────────────────────────────────────────
export const getCities = async (page = 0, size = 15): Promise<PageResponse<CityResponse>> => {
    const res = await apiClient.get<PageResponse<CityResponse>>('/cities', {
        params: { page, size, sortBy: 'name', sortDirection: 'asc' },
    });
    return res.data;
};

export const searchCities = async (keyword: string, page = 0, size = 15): Promise<PageResponse<CityResponse>> => {
    const res = await apiClient.get<PageResponse<CityResponse>>('/cities/search', {
        params: { keyword, page, size },
    });
    return res.data;
};

export const createCity = async (data: CityRequest): Promise<CityResponse> => {
    const res = await apiClient.post<CityResponse>('/cities', data);
    return res.data;
};

export const updateCity = async (id: number, data: CityRequest): Promise<CityResponse> => {
    const res = await apiClient.put<CityResponse>(`/cities/${id}`, data);
    return res.data;
};

export const deleteCity = async (id: number): Promise<void> => {
    await apiClient.delete(`/cities/${id}`);
};

// ─── Airport API ──────────────────────────────────────────────────────────────
export const getAirports = async (): Promise<AirportResponse[]> => {
    const res = await apiClient.get<AirportResponse[]>('/airports');
    return res.data;
};

export const getAirportsByCity = async (cityId: number): Promise<AirportResponse[]> => {
    const res = await apiClient.get<AirportResponse[]>(`/airports/city/${cityId}`);
    return res.data;
};

export const createAirport = async (data: AirportRequest): Promise<AirportResponse> => {
    const res = await apiClient.post<AirportResponse>('/airports', data);
    return res.data;
};

export const updateAirport = async (id: number, data: AirportRequest): Promise<AirportResponse> => {
    const res = await apiClient.put<AirportResponse>(`/airports/${id}`, data);
    return res.data;
};

export const deleteAirport = async (id: number): Promise<void> => {
    await apiClient.delete(`/airports/${id}`);
};
