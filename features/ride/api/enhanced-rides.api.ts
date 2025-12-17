/**
 * Enhanced Rides API
 * Client for promo codes, scheduled rides, tips, sharing, referrals, and surge
 */

import { fetchClient, ApiResponse } from '@/shared/api';
import {
    PromoValidationRequest,
    PromoValidationResult,
    ScheduledRideRequest,
    ScheduledRide,
    MultiStopRequest,
    MultiStopFareBreakdown,
    TipEligibility,
    TipRequest,
    TipResult,
    ShareTripRequest,
    SharedTrip,
    ReferralStats,
    ApplyReferralResult,
    SurgeInfo,
} from '../types/enhanced-rides.types';

const BASE_URL = '/customer/enhanced-rides';

export const enhancedRidesApi = {
    // ===== PROMO CODES =====
    validatePromo: async (data: PromoValidationRequest): Promise<PromoValidationResult> => {
        const response = await fetchClient<ApiResponse<PromoValidationResult>>({
            method: 'POST',
            url: `${BASE_URL}/promo/validate`,
            body: data,
            requiresAuth: true,
        });
        return response.data;
    },

    // ===== SCHEDULED RIDES =====
    createScheduledRide: async (data: ScheduledRideRequest): Promise<{ rideId: number; scheduledAt: string }> => {
        const response = await fetchClient<ApiResponse<{ rideId: number; scheduledAt: string }>>({
            method: 'POST',
            url: `${BASE_URL}/scheduled`,
            body: data,
            requiresAuth: true,
        });
        return response.data;
    },

    getScheduledRides: async (): Promise<ScheduledRide[]> => {
        const response = await fetchClient<ApiResponse<ScheduledRide[]>>({
            method: 'GET',
            url: `${BASE_URL}/scheduled`,
            requiresAuth: true,
        });
        return response.data;
    },

    cancelScheduledRide: async (rideId: number): Promise<void> => {
        await fetchClient({
            method: 'POST',
            url: `${BASE_URL}/scheduled/${rideId}/cancel`,
            requiresAuth: true,
        });
    },

    // ===== MULTI-STOP =====
    calculateMultiStopFare: async (stops: any[], tierId: number): Promise<MultiStopFareBreakdown> => {
        const response = await fetchClient<ApiResponse<MultiStopFareBreakdown>>({
            method: 'POST',
            url: `${BASE_URL}/multi-stop/calculate`,
            body: { stops, tierId },
            requiresAuth: true,
        });
        return response.data;
    },

    createMultiStopRide: async (data: MultiStopRequest): Promise<{ rideId: number; fareBreakdown: MultiStopFareBreakdown }> => {
        const response = await fetchClient<ApiResponse<{ rideId: number; fareBreakdown: MultiStopFareBreakdown }>>({
            method: 'POST',
            url: `${BASE_URL}/multi-stop`,
            body: data,
            requiresAuth: true,
        });
        return response.data;
    },

    // ===== TIPS =====
    canTip: async (rideId: number): Promise<TipEligibility> => {
        const response = await fetchClient<ApiResponse<TipEligibility>>({
            method: 'GET',
            url: `${BASE_URL}/tips/can-tip/${rideId}`,
            requiresAuth: true,
        });
        return response.data;
    },

    submitTip: async (data: TipRequest): Promise<TipResult> => {
        const response = await fetchClient<ApiResponse<TipResult>>({
            method: 'POST',
            url: `${BASE_URL}/tips`,
            body: data,
            requiresAuth: true,
        });
        return response.data;
    },

    // ===== SHARE TRIP =====
    createShareLink: async (data: ShareTripRequest): Promise<SharedTrip> => {
        const response = await fetchClient<ApiResponse<SharedTrip>>({
            method: 'POST',
            url: `${BASE_URL}/share`,
            body: data,
            requiresAuth: true,
        });
        return response.data;
    },

    shareWithEmergencyContacts: async (rideId: number): Promise<SharedTrip[]> => {
        const response = await fetchClient<ApiResponse<SharedTrip[]>>({
            method: 'POST',
            url: `${BASE_URL}/share/emergency-contacts/${rideId}`,
            requiresAuth: true,
        });
        return response.data;
    },

    // ===== REFERRALS =====
    getReferralCode: async (): Promise<{ code: string }> => {
        const response = await fetchClient<ApiResponse<{ code: string }>>({
            method: 'GET',
            url: `${BASE_URL}/referral/code`,
            requiresAuth: true,
        });
        return response.data;
    },

    getReferralStats: async (): Promise<ReferralStats> => {
        const response = await fetchClient<ApiResponse<ReferralStats>>({
            method: 'GET',
            url: `${BASE_URL}/referral/stats`,
            requiresAuth: true,
        });
        return response.data;
    },

    applyReferralCode: async (code: string): Promise<ApplyReferralResult> => {
        const response = await fetchClient<ApiResponse<ApplyReferralResult>>({
            method: 'POST',
            url: `${BASE_URL}/referral/apply`,
            body: { code },
            requiresAuth: true,
        });
        return response.data;
    },

    // ===== SURGE =====
    getSurge: async (lat: number, lng: number): Promise<SurgeInfo> => {
        const response = await fetchClient<ApiResponse<SurgeInfo>>({
            method: 'GET',
            url: `${BASE_URL}/surge?lat=${lat}&lng=${lng}`,
            requiresAuth: true,
        });
        return response.data;
    },
};
