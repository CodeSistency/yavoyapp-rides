/**
 * Ride API Service
 */

import { fetchClient, ApiResponse } from '@/shared/api';
import {
    VehicleType,
    PaymentMethod,
    CreateRideRequest,
    CreateRideResponse,
    CancelRideRequest,
    SubmitRatingRequest,
    CurrentRideResponse,
    RouteData,
    SosRequest,
    SosResponse,
} from '../types';
import { rideEndpoints } from './endpoints';

export const rideApi = {
    /**
     * Get available vehicle types
     */
    getVehicleTypes: async (): Promise<VehicleType[]> => {
        const response = await fetchClient<ApiResponse<VehicleType[]>>({
            method: 'GET',
            url: rideEndpoints.vehicleTypes,
            requiresAuth: true,
        });
        return response.data;
    },

    /**
     * Get user's payment methods
     */
    getPaymentMethods: async (): Promise<PaymentMethod[]> => {
        const response = await fetchClient<ApiResponse<PaymentMethod[]>>({
            method: 'GET',
            url: rideEndpoints.paymentMethods,
            requiresAuth: true,
        });
        return response.data;
    },

    /**
     * Create a new ride
     */
    createRide: async (data: CreateRideRequest): Promise<CreateRideResponse> => {
        const response = await fetchClient<ApiResponse<CreateRideResponse>, CreateRideRequest>({
            method: 'POST',
            url: rideEndpoints.create,
            body: data,
            requiresAuth: true,
        });
        return response.data;
    },

    /**
     * Get current active ride
     */
    getCurrentRide: async (): Promise<CurrentRideResponse | null> => {
        try {
            const response = await fetchClient<ApiResponse<CurrentRideResponse>>({
                method: 'GET',
                url: rideEndpoints.current,
                requiresAuth: true,
            });
            return response.data;
        } catch {
            // No active ride
            return null;
        }
    },

    /**
     * Get ride route data
     */
    getRouteData: async (rideId: number): Promise<RouteData> => {
        const response = await fetchClient<ApiResponse<RouteData>>({
            method: 'GET',
            url: rideEndpoints.route(rideId),
            requiresAuth: true,
        });
        return response.data;
    },

    /**
     * Cancel a ride
     */
    cancelRide: async (rideId: number, data?: CancelRideRequest): Promise<void> => {
        await fetchClient<ApiResponse<void>, CancelRideRequest>({
            method: 'POST',
            url: rideEndpoints.cancel(rideId),
            body: data,
            requiresAuth: true,
        });
    },

    /**
     * Submit ride rating
     */
    submitRating: async (rideId: number, data: SubmitRatingRequest): Promise<void> => {
        await fetchClient<ApiResponse<void>, SubmitRatingRequest>({
            method: 'POST',
            url: rideEndpoints.rating(rideId),
            body: data,
            requiresAuth: true,
        });
    },

    /**
     * Send SOS emergency alert
     */
    sendSos: async (rideId: number, data: SosRequest): Promise<SosResponse> => {
        const response = await fetchClient<ApiResponse<SosResponse>, SosRequest>({
            method: 'POST',
            url: rideEndpoints.sos(rideId),
            body: data,
            requiresAuth: true,
        });
        return response.data;
    },
};
