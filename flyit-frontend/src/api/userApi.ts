import apiClient from './apiClient';
import type { User } from '../types';

export const userApi = {
    getProfile: async (): Promise<User> => {
        const response = await apiClient.get<User>('/users/profile');
        return response.data;
    },

    getUserById: async (userId: number): Promise<User> => {
        const response = await apiClient.get<User>(`/users/${userId}`);
        return response.data;
    }
};
