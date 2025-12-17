/**
 * Enhanced Rides API Types
 * Types for promo codes, scheduled rides, tips, sharing, referrals, and surge
 */

// ===== PROMO CODES =====

export interface PromoValidationRequest {
    code: string;
    fareAmount: number;
}

export interface PromoValidationResult {
    isValid: boolean;
    errorMessage?: string;
    discountAmount?: number;
    promoCode?: {
        code: string;
        type: 'percentage' | 'fixed_amount' | 'free_ride';
        value: number;
    };
}

// ===== SCHEDULED RIDES =====

export interface ScheduledRideRequest {
    pickupAddress: string;
    pickupLat: number;
    pickupLng: number;
    destinationAddress: string;
    destinationLat: number;
    destinationLng: number;
    vehicleTypeId: number;
    tierId: number;
    scheduledAt: string; // ISO date string
    paymentMethod: string;
}

export interface ScheduledRide {
    rideId: number;
    originAddress: string;
    destinationAddress: string;
    scheduledAt: string;
    tierName?: string;
    status: string;
}

// ===== MULTI-STOP =====

export interface Waypoint {
    order: number;
    address: string;
    lat: number;
    lng: number;
}

export interface MultiStopRequest {
    pickup: Waypoint;
    stops: Waypoint[];
    destination: Waypoint;
    vehicleTypeId: number;
    tierId: number;
    paymentMethod: string;
}

export interface MultiStopFareBreakdown {
    segments: {
        from: string;
        to: string;
        distance: number;
        duration: number;
        fare: number;
    }[];
    totalDistance: number;
    totalDuration: number;
    totalFare: number;
    stopFees: number;
}

// ===== TIPS =====

export interface TipEligibility {
    canTip: boolean;
    reason?: string;
    suggestedAmounts?: number[];
}

export interface TipRequest {
    rideId: number;
    amount: number;
}

export interface TipResult {
    tipId: number;
    amount: number;
    driverReceived: number;
}

// ===== SHARE TRIP =====

export interface ShareTripRequest {
    rideId: number;
    contactName?: string;
    contactPhone?: string;
}

export interface SharedTrip {
    shareId: string;
    rideId: number;
    shareUrl: string;
    expiresAt: string;
}

// ===== REFERRALS =====

export interface ReferralStats {
    code: string;
    totalReferrals: number;
    completedReferrals: number;
    totalEarned: number;
}

export interface ApplyReferralResult {
    success: boolean;
    message: string;
}

// ===== SURGE PRICING =====

export interface SurgeInfo {
    multiplier: number;
    isActive: boolean;
    reason: string;
    expiresAt?: string;
}
