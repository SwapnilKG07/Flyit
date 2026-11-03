import { useCallback, useEffect, useState } from "react";
import type { PageResponse, FlightInstanceResponse } from "../../../types";
import { instanceApi } from "../../../api/instanceApi";
import axios from "axios";

export const useGetInstancesByFlightId = (
    flightId?: number,
    onDate?: string,
    upcomingOnly?: boolean,
    page: number = 0,
    size: number = 10
) => {
    const [instances, setInstances] = useState<PageResponse<FlightInstanceResponse> | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchInstances = useCallback(async () => {
        if (!flightId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const data = await instanceApi.getInstancesByAirline(page, size, flightId, onDate, upcomingOnly);
            setInstances(data);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || 'Failed to fetch flight instances');
            } else {
                setError('An unexpected error occurred');
            }
        } finally {
            setLoading(false);
        }
    }, [flightId, onDate, upcomingOnly, page, size]);

    useEffect(() => {
        fetchInstances();
    }, [fetchInstances]);

    return { instances, loading, error, refetch: fetchInstances };
};

export const useCreateInstance = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createInstance = async (data: any) => {
        setLoading(true);
        setError(null);
        try {
            const response = await instanceApi.createInstance(data);
            return response;
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create manual flight instance');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { createInstance, loading, error };
};

export const useAssignAircraft = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const assignAircraft = async (instanceId: number, aircraftId: number) => {
        setLoading(true);
        setError(null);
        try {
            const response = await instanceApi.assignAircraft(instanceId, aircraftId);
            return response;
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to assign aircraft');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { assignAircraft, loading, error };
};

export const useCancelInstance = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const cancelInstance = async (instanceId: number) => {
        setLoading(true);
        setError(null);
        try {
            await instanceApi.cancelInstance(instanceId);
            return { success: true };
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to cancel instance');
            return { success: false, error: err.response?.data?.message || 'Failed to cancel instance' };
        } finally {
            setLoading(false);
        }
    };

    return { cancelInstance, loading, error };
};
