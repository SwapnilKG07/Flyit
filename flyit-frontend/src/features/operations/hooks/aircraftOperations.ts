import { useState, useEffect } from 'react';
import { aircraftsApi } from '../../../api/aircraftsApi';
import type { AircraftResponse } from '../../../types';

export const useGetAircrafts = () => {
    const [aircrafts, setAircrafts] = useState<AircraftResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAircrafts = async () => {
        try {
            setLoading(true);
            const data = await aircraftsApi.listAircrafts();
            setAircrafts(data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to fetch aircrafts');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAircrafts();
    }, []);

    return { aircrafts, loading, error, refetch: fetchAircrafts };
};
