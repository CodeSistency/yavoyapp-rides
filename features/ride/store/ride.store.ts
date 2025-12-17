/**
 * Ride Store
 * 
 * Zustand store for customer ride state management.
 * Includes state machine validation and persistence.
 */

import { create } from 'zustand';
import { subscribeWithSelector, persist, devtools } from 'zustand/middleware';
import { zustandRideStorage } from '@/shared/storage';
import {
    RideStatus,
    Location,
    VehicleType,
    VehicleTier,
    PaymentMethodType,
    Driver,
    DriverNavigationState,
    RouteData,
    Ride,
    Coordinates,
    VALID_TRANSITIONS,
} from '../types';

interface RideState {
    // Ride basic
    currentRide: Ride | null;
    rideId: number | null;
    status: RideStatus;

    // Locations
    origin: Location | null;
    destination: Location | null;

    // Selections
    selectedVehicleType: VehicleType | null;
    selectedTier: VehicleTier | null;

    // Payment
    selectedPaymentMethod: PaymentMethodType | null;
    paymentMethodDetail: string | null; // Details like mobile payment reference
    paymentReference: string | null;
    paymentVerified: boolean;

    // Routes
    routeToPickup: RouteData | null;
    routeToDestination: RouteData | null;
    routeDistance: number | null;
    routeDuration: number | null;

    // Driver
    assignedDriver: Driver | null;
    driverLocation: Coordinates | null;
    driverInitialLocation: Coordinates | null;
    driverNavigationState: DriverNavigationState | null;

    // Fare
    estimatedFare: number | null;
    currentFare: number;
    finalFare: number | null;

    // Trip timing
    tripStartTime: number | null;
    tripStartLocation: Coordinates | null;

    // Trip progress
    tripProgress: number;
    tripRemainingDistance: number | null;
    tripRemainingTime: number | null;

    // Error states
    noDriversAvailable: boolean;

    // Persistence metadata
    savedAt: number | null;
    needsSync: boolean;
}

interface RideActions {
    // Location actions
    setOrigin: (origin: Location) => void;
    setDestination: (destination: Location) => void;

    // Selection actions
    setSelectedVehicleType: (type: VehicleType | null) => void;
    setSelectedTier: (tier: VehicleTier | null) => void;

    // Payment actions
    setSelectedPaymentMethod: (method: PaymentMethodType | null) => void;
    setPaymentMethodDetail: (detail: string | null) => void;
    setPaymentReference: (reference: string | null) => void;
    setPaymentVerified: (verified: boolean) => void;

    // Ride actions
    setCurrentRide: (ride: Ride | null) => void;
    setRideId: (rideId: number | null) => void;
    setStatus: (status: RideStatus) => void;
    transitionTo: (status: RideStatus) => boolean;

    // Driver actions
    setAssignedDriver: (driver: Driver | null) => void;
    setDriverLocation: (location: Coordinates) => void;
    setDriverInitialLocation: (location: Coordinates | null) => void;
    updateDriverNavigationState: (state: DriverNavigationState | null) => void;

    // Route actions
    setRouteToPickup: (route: RouteData | null) => void;
    setRouteToDestination: (route: RouteData | null) => void;
    setRouteInfo: (distance: number | null, duration: number | null) => void;

    // Fare actions
    setEstimatedFare: (fare: number | null) => void;
    updateCurrentFare: (fare: number) => void;
    setFinalFare: (fare: number) => void;

    // Trip actions
    startTrip: () => void;
    setTripProgress: (progress: number) => void;
    setTripProgressData: (data: { progress: number; remainingDistance: number; remainingTime: number }) => void;

    // Error states
    setNoDriversAvailable: (available: boolean) => void;

    // Reset
    resetRide: () => void;
}

type RideStore = RideState & RideActions;

const initialState: RideState = {
    currentRide: null,
    rideId: null,
    status: 'idle',
    origin: null,
    destination: null,
    selectedVehicleType: null,
    selectedTier: null,
    selectedPaymentMethod: null,
    paymentMethodDetail: null,
    paymentReference: null,
    paymentVerified: false,
    routeToPickup: null,
    routeToDestination: null,
    routeDistance: null,
    routeDuration: null,
    assignedDriver: null,
    driverLocation: null,
    driverInitialLocation: null,
    driverNavigationState: null,
    estimatedFare: null,
    currentFare: 0,
    finalFare: null,
    tripStartTime: null,
    tripStartLocation: null,
    tripProgress: 0,
    tripRemainingDistance: null,
    tripRemainingTime: null,
    noDriversAvailable: false,
    savedAt: null,
    needsSync: false,
};

export const useRideStore = create<RideStore>()(
    devtools(
        subscribeWithSelector(
            persist(
                (set, get) => ({
                    ...initialState,

                    // Location actions
                    setOrigin: (origin) => {
                        console.log('📍 [RIDE] Setting origin:', origin.text);
                        set({ origin, savedAt: Date.now() });
                    },

                    setDestination: (destination) => {
                        console.log('📍 [RIDE] Setting destination:', destination.text);
                        set({ destination, savedAt: Date.now() });
                    },

                    // Selection actions
                    setSelectedVehicleType: (type) => {
                        console.log('🚗 [RIDE] Setting vehicle type:', type?.name);
                        set({ selectedVehicleType: type, savedAt: Date.now() });
                    },

                    setSelectedTier: (tier) => {
                        console.log('🎫 [RIDE] Setting tier:', tier?.name);
                        set({ selectedTier: tier, savedAt: Date.now() });
                    },

                    setSelectedPaymentMethod: (method) => {
                        console.log('💳 [RIDE] Setting payment method:', method);
                        set({ selectedPaymentMethod: method, savedAt: Date.now() });
                    },

                    setPaymentMethodDetail: (detail) => {
                        console.log('💳 [RIDE] Setting payment detail:', detail);
                        set({ paymentMethodDetail: detail });
                    },

                    setPaymentReference: (reference) => set({ paymentReference: reference }),
                    setPaymentVerified: (verified) => set({ paymentVerified: verified }),

                    // Ride actions
                    setCurrentRide: (ride) => set({
                        currentRide: ride,
                        savedAt: Date.now(),
                        needsSync: ride !== null,
                    }),

                    setRideId: (rideId) => set({
                        rideId,
                        savedAt: Date.now(),
                        needsSync: rideId !== null,
                    }),

                    setStatus: (status) => {
                        const prevStatus = get().status;
                        console.log('🔄 [RIDE] Status change:', prevStatus, '→', status);
                        set({ status, savedAt: Date.now(), needsSync: status !== 'idle' });
                    },

                    transitionTo: (newStatus) => {
                        const currentStatus = get().status;
                        const validTransitions = VALID_TRANSITIONS[currentStatus];

                        if (!validTransitions.includes(newStatus)) {
                            console.error('❌ [RIDE] Invalid transition:', currentStatus, '→', newStatus);
                            return false;
                        }

                        get().setStatus(newStatus);
                        return true;
                    },

                    // Driver actions
                    setAssignedDriver: (driver) => {
                        console.log('👤 [RIDE] Driver assigned:', driver?.name);
                        set({ assignedDriver: driver, savedAt: Date.now(), needsSync: driver !== null });
                    },

                    setDriverLocation: (location) => set({ driverLocation: location }),

                    setDriverInitialLocation: (location) => set({ driverInitialLocation: location }),

                    updateDriverNavigationState: (state) => set({ driverNavigationState: state }),

                    // Route actions
                    setRouteToPickup: (route) => set({ routeToPickup: route, savedAt: Date.now() }),

                    setRouteToDestination: (route) => set({ routeToDestination: route, savedAt: Date.now() }),

                    setRouteInfo: (distance, duration) => set({
                        routeDistance: distance,
                        routeDuration: duration,
                        savedAt: Date.now(),
                    }),

                    // Fare actions
                    setEstimatedFare: (fare) => set({ estimatedFare: fare }),

                    updateCurrentFare: (fare) => set({ currentFare: fare }),

                    setFinalFare: (fare) => set({ finalFare: fare }),

                    // Trip actions
                    startTrip: () => {
                        const { driverLocation } = get();
                        console.log('🚀 [RIDE] Trip started');
                        set({
                            tripStartTime: Date.now(),
                            tripStartLocation: driverLocation,
                            savedAt: Date.now(),
                        });
                    },

                    setTripProgress: (progress) => set({
                        tripProgress: Math.max(0, Math.min(100, progress)),
                    }),

                    setTripProgressData: (data) => set({
                        tripProgress: Math.max(0, Math.min(100, data.progress)),
                        tripRemainingDistance: data.remainingDistance,
                        tripRemainingTime: data.remainingTime,
                    }),

                    // Error states
                    setNoDriversAvailable: (available) => {
                        console.log('⚠️ [RIDE] No drivers available:', available);
                        set({ noDriversAvailable: available });
                    },

                    // Reset
                    resetRide: () => {
                        console.log('🧹 [RIDE] Resetting ride state');
                        set({ ...initialState });
                    },
                }),
                {
                    name: 'ride-storage',
                    storage: zustandRideStorage,
                    // Persist only essential ride state, cast to satisfy type checker
                    partialize: (state) => ({
                        currentRide: state.currentRide,
                        rideId: state.rideId,
                        status: state.status,
                        origin: state.origin,
                        destination: state.destination,
                        selectedVehicleType: state.selectedVehicleType,
                        selectedTier: state.selectedTier,
                        selectedPaymentMethod: state.selectedPaymentMethod,
                        routeToPickup: state.routeToPickup,
                        routeToDestination: state.routeToDestination,
                        assignedDriver: state.assignedDriver,
                        estimatedFare: state.estimatedFare,
                        savedAt: state.savedAt,
                        needsSync: state.needsSync,
                    }) as RideStore,
                    onRehydrateStorage: () => (state, error) => {
                        if (error) {
                            console.error('❌ [RIDE] Rehydration error:', error);
                            return;
                        }

                        if (!state) return;

                        // Validate saved state age
                        const maxAge = 60 * 60 * 1000; // 1 hour
                        if (state.savedAt && Date.now() - state.savedAt > maxAge) {
                            console.log('⏰ [RIDE] State too old, resetting');
                            useRideStore.getState().resetRide();
                            return;
                        }

                        // Validate state consistency
                        if (state.status === 'in_transit' && !state.tripStartTime) {
                            console.warn('⚠️ [RIDE] Inconsistent state, resetting');
                            useRideStore.getState().resetRide();
                            return;
                        }

                        console.log('✅ [RIDE] State rehydrated, status:', state.status);
                    },
                }
            )
        ),
        { name: 'ride-store' }
    )
);

// Selectors
export const useRideStatus = () => useRideStore((s) => s.status);
export const useOrigin = () => useRideStore((s) => s.origin);
export const useDestination = () => useRideStore((s) => s.destination);
export const useSelectedVehicleType = () => useRideStore((s) => s.selectedVehicleType);
export const useSelectedTier = () => useRideStore((s) => s.selectedTier);
export const useSelectedPaymentMethod = () => useRideStore((s) => s.selectedPaymentMethod);
export const useAssignedDriver = () => useRideStore((s) => s.assignedDriver);
export const useDriverLocation = () => useRideStore((s) => s.driverLocation);
export const useRouteToPickup = () => useRideStore((s) => s.routeToPickup);
export const useRouteToDestination = () => useRideStore((s) => s.routeToDestination);
export const useEstimatedFare = () => useRideStore((s) => s.estimatedFare);
export const useFinalFare = () => useRideStore((s) => s.finalFare);
export const useTripProgress = () => useRideStore((s) => s.tripProgress);
