/**
 * useRideBootstrap Hook
 * 
 * Prefetches ride-related data (vehicle types, payment methods) 
 * to avoid loading delays when user navigates to vehicle selection.
 * 
 * Call this hook early in the app (e.g., on home screen mount)
 * to ensure data is cached before user needs it.
 */

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { rideApi } from '../api';

export function useRideBootstrap() {
    const queryClient = useQueryClient();

    useEffect(() => {
        // Prefetch vehicle types (most important for vehicle selection)
        queryClient.prefetchQuery({
            queryKey: ['ride', 'vehicleTypes'],
            queryFn: () => rideApi.getVehicleTypes(),
            staleTime: 1000 * 60 * 60, // 1 hour
        });

        // Prefetch payment methods
        queryClient.prefetchQuery({
            queryKey: ['ride', 'paymentMethods'],
            queryFn: () => rideApi.getPaymentMethods(),
            staleTime: 1000 * 60 * 10, // 10 minutes
        });

        console.log('🚀 [BOOTSTRAP] Prefetching ride data...');
    }, [queryClient]);
}
