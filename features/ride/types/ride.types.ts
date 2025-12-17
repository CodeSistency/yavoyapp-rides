/**
 * Ride Feature - Types
 * 
 * Core type definitions for the ride feature.
 */

import { z } from 'zod';

// ============================================
// Location Types
// ============================================

export interface Coordinates {
    latitude: number;
    longitude: number;
}

export interface Location {
    text: string;
    coords: Coordinates;
}

// ============================================
// Ride Status
// ============================================

export type RideStatus =
    | 'idle'
    | 'selecting_destination'
    | 'confirming_origin'
    | 'selecting_vehicle'
    | 'selecting_payment'
    | 'payment_detail'
    | 'searching_driver'
    | 'driver_assigned'
    | 'driver_coming'
    | 'driver_arrived'
    | 'trip_started'
    | 'in_transit'
    | 'arrived_destination'
    | 'rating'
    | 'completed';

// Valid status transitions
export const VALID_TRANSITIONS: Record<RideStatus, RideStatus[]> = {
    'idle': ['selecting_destination'],
    'selecting_destination': ['confirming_origin', 'idle'],
    'confirming_origin': ['selecting_vehicle', 'selecting_destination'],
    'selecting_vehicle': ['selecting_payment', 'confirming_origin'],
    'selecting_payment': ['payment_detail', 'searching_driver', 'selecting_vehicle'],
    'payment_detail': ['selecting_payment', 'searching_driver'],
    'searching_driver': ['driver_assigned', 'idle'],
    'driver_assigned': ['driver_coming', 'idle'],
    'driver_coming': ['driver_arrived', 'idle'],
    'driver_arrived': ['trip_started', 'idle'],
    'trip_started': ['in_transit'],
    'in_transit': ['arrived_destination'],
    'arrived_destination': ['rating'],
    'rating': ['completed', 'idle'],
    'completed': ['idle'],
};

// ============================================
// Vehicle Types
// ============================================

export interface VehicleTier {
    id: number;
    name: string;
    baseFare: number;
    minimumFare: number;
    perKmRate: number;
    perMinuteRate: number;
    estimatedTime: number;
    estimatedPrice: number;
    minPassengers: number;
    maxPassengers: number;
    features: string[];
    imageUrl?: string | null;
}

export interface VehicleType {
    id: number;
    name: string;
    displayName: string;
    category: string;
    icon: string;
    tiers: VehicleTier[];
}

// ============================================
// Payment Types
// ============================================

export type PaymentMethodType = 'cash' | 'mobile_payment' | 'card';

export interface PaymentMethod {
    id: string;
    type: PaymentMethodType;
    name: string;
    details?: string;
    isDefault?: boolean;
}

// ============================================
// Driver Types
// ============================================

export interface DriverVehicle {
    make: string;
    model: string;
    plate: string;
    color: string;
}

export interface Driver {
    id: number;
    name: string;
    rating: number;
    totalTrips: number;
    phone?: string;
    photoUrl?: string;
    vehicle: DriverVehicle;
    location: Coordinates;
    estimatedArrival: number;
}

export interface DriverNavigationState {
    currentStep: string;
    remainingDistance: number;
    remainingTime: number;
    currentSpeed: number;
    currentBearing?: number;
}

// ============================================
// Route Types
// ============================================

export interface RouteStep {
    instruction: string;
    distance: number;
    duration: number;
    startLocation: Coordinates;
    endLocation: Coordinates;
}

export interface RouteData {
    id: string;
    distance: number;
    duration: number;
    geometry: string | null; // Encoded polyline
    steps: RouteStep[];
}

// ============================================
// Ride Types
// ============================================

export interface Ride {
    id: string;
    rideId: number | null;
    origin: Location;
    destination: Location;
    vehicleType: VehicleType;
    tier: VehicleTier;
    paymentMethod: PaymentMethodType;
    estimatedFare: number;
    createdAt: number;
}

export interface CurrentRideResponse {
    rideId: number;
    status: string;
    originAddress: string;
    destinationAddress: string;
    origin: { lat: number; lng: number };
    destination: { lat: number; lng: number };
    driver?: {
        id: number;
        firstName: string;
        lastName: string;
        phone?: string;
        photoUrl?: string;
        rating: number;
        vehicle?: {
            make: string;
            model: string;
            color?: string;
            licensePlate: string;
        };
    };
    farePrice: number;
    paymentStatus: string;
    createdAt: string;
}

// ============================================
// API Request/Response Types
// ============================================

export interface CreateRideRequest {
    pickup: {
        address: string;
        lat: number;
        lng: number;
    };
    destination: {
        address: string;
        lat: number;
        lng: number;
    };
    vehicleTypeId: number;
    tierId: number;
    paymentMethod: PaymentMethodType;
}

export interface CreateRideResponse {
    rideId: number;
    status: string;
}

export interface CancelRideRequest {
    reason?: string;
}

export interface SubmitRatingRequest {
    rating: number;
    comment?: string;
}

export type SosType = 'emergency' | 'unsafe_driver' | 'vehicle_issue' | 'other';

export interface SosRequest {
    rideId: number;
    type: SosType;
    description?: string;
    location?: {
        latitude: number;
        longitude: number;
    };
}

export interface SosResponse {
    sosId: number;
    message: string;
    supportNumber: string;
    createdAt: string;
}

// ============================================
// Zod Schemas for Validation
// ============================================

export const createRideSchema = z.object({
    pickup: z.object({
        address: z.string().min(1),
        lat: z.number(),
        lng: z.number(),
    }),
    destination: z.object({
        address: z.string().min(1),
        lat: z.number(),
        lng: z.number(),
    }),
    vehicleTypeId: z.number().positive(),
    tierId: z.number().positive(),
    paymentMethod: z.enum(['cash', 'mobile_payment', 'card']),
});

export const cancelRideSchema = z.object({
    reason: z.string().optional(),
});

export const submitRatingSchema = z.object({
    rating: z.number().min(1).max(5),
    comment: z.string().optional(),
});
