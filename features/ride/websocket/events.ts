/**
 * Ride WebSocket Events
 * 
 * Type definitions for ride WebSocket events from the backend.
 */

import { Coordinates } from '../types';

// ============================================
// Inbound Events (from server)
// ============================================

export interface RideCreatedEvent {
    rideId: number;
    pickup: {
        lat: number;
        lng: number;
        address: string;
    };
    destination: {
        lat: number;
        lng: number;
        address: string;
    };
    estimatedFare: number;
    status: string;
}

export interface RideDriverAssignedEvent {
    rideId: number;
    driverId: number;
    driver: {
        firstName: string;
        lastName: string;
        phone?: string;
        photoUrl?: string;
        rating: number;
        vehicle: {
            make: string;
            model: string;
            licensePlate: string;
            color?: string;
        };
    };
    eta: number;
    routes: {
        toPickup: {
            distance: number;
            duration: number;
            geometry: string | null;
        };
        toDestination: {
            distance: number;
            duration: number;
            geometry: string | null;
        };
    };
}

export interface RideDriverLocationEvent {
    rideId: number;
    location: {
        lat: number;
        lng: number;
    };
    bearing?: number;
    eta: number;
}

export interface RideArrivedAtPickupEvent {
    rideId: number;
    arrivedAt: number;
}

export interface RideStartedEvent {
    rideId: number;
    startedAt: number;
}

export interface RideProgressUpdateEvent {
    rideId: number;
    progress: number;
    remainingDistance: number;
    remainingTime: number;
    currentLocation: Coordinates;
}

export interface RideArrivedAtDestinationEvent {
    rideId: number;
    arrivedAt: number;
}

export interface RideCompletedEvent {
    rideId: number;
    finalFare: number;
    completedAt: number;
}

export interface RideCancelledEvent {
    rideId: number;
    cancelledBy: 'customer' | 'driver' | 'system';
    reason?: string;
}

export interface RideNoDriversAvailableEvent {
    rideId: number;
    message: string;
}

export interface RideRouteRecalculatedEvent {
    rideId: number;
    newRoute: {
        id: string;
        distance: number;
        duration: number;
        geometry: string | null;
    };
}

// ============================================
// Event Names
// ============================================

export const RIDE_EVENTS = {
    CREATED: 'ride:created',
    DRIVER_ASSIGNED: 'ride:driver-assigned',
    DRIVER_LOCATION: 'ride:driver-location',
    ARRIVED_AT_PICKUP: 'ride:arrived-at-pickup',
    STARTED: 'ride:started',
    PROGRESS_UPDATE: 'ride:progress-update',
    ARRIVED_AT_DESTINATION: 'ride:arrived-at-destination',
    COMPLETED: 'ride:completed',
    CANCELLED: 'ride:cancelled',
    NO_DRIVERS: 'ride:no-drivers-available',
    ROUTE_RECALCULATED: 'ride:route-recalculated',
} as const;
