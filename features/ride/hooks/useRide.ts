/**
 * useRide Hook
 * 
 * Main hook for ride operations combining API, store, and WebSocket.
 */

import { useEffect, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getWebSocketClient } from '@/shared/websocket';
import { useAuthStore } from '@/features/auth';
import { useRideStore } from '../store';
import { rideApi } from '../api';
import { RideWebSocket } from '../websocket';
import {
    CreateRideRequest,
    SubmitRatingRequest,
    RouteData,
    createRideSchema,
    cancelRideSchema,
    submitRatingSchema,
} from '../types';


export function useRide() {
    const queryClient = useQueryClient();
    const wsClient = getWebSocketClient();
    const rideWs = useRef<RideWebSocket | null>(null);

    // Auth store
    const user = useAuthStore((s) => s.user);

    // Store values
    const status = useRideStore((s) => s.status);
    const rideId = useRideStore((s) => s.rideId);
    const origin = useRideStore((s) => s.origin);
    const destination = useRideStore((s) => s.destination);
    const selectedVehicleType = useRideStore((s) => s.selectedVehicleType);
    const selectedTier = useRideStore((s) => s.selectedTier);
    const selectedPaymentMethod = useRideStore((s) => s.selectedPaymentMethod);
    const assignedDriver = useRideStore((s) => s.assignedDriver);
    const estimatedFare = useRideStore((s) => s.estimatedFare);
    const noDriversAvailable = useRideStore((s) => s.noDriversAvailable);

    // Store actions
    const setRideId = useRideStore((s) => s.setRideId);
    const setStatus = useRideStore((s) => s.setStatus);
    const setOrigin = useRideStore((s) => s.setOrigin);
    const setDestination = useRideStore((s) => s.setDestination);
    const setAssignedDriver = useRideStore((s) => s.setAssignedDriver);
    const setDriverLocation = useRideStore((s) => s.setDriverLocation);
    const setDriverInitialLocation = useRideStore((s) => s.setDriverInitialLocation);
    const updateDriverNavigationState = useRideStore((s) => s.updateDriverNavigationState);
    const setRouteToPickup = useRideStore((s) => s.setRouteToPickup);
    const setRouteToDestination = useRideStore((s) => s.setRouteToDestination);
    const setEstimatedFare = useRideStore((s) => s.setEstimatedFare);
    const setFinalFare = useRideStore((s) => s.setFinalFare);
    const setTripProgressData = useRideStore((s) => s.setTripProgressData);
    const startTrip = useRideStore((s) => s.startTrip);
    const resetRide = useRideStore((s) => s.resetRide);
    const setCurrentRide = useRideStore((s) => s.setCurrentRide);

    // Initialize WebSocket handler
    useEffect(() => {
        if (!rideWs.current && wsClient.isConnected()) {
            rideWs.current = new RideWebSocket(wsClient);
        }

        return () => {
            rideWs.current?.cleanup();
        };
    }, [wsClient]);

    // Join user room for receiving user-specific events (like ride:created)
    useEffect(() => {
        if (!user?.id || !rideWs.current) return;

        if (wsClient.isConnected()) {
            console.log('🔌 [RIDE] Joining user room:', user.id);
            rideWs.current.joinUserRoom(user.id);
        }

        return () => {
            if (user?.id && rideWs.current) {
                rideWs.current.leaveUserRoom(user.id);
            }
        };
    }, [user?.id, wsClient]);

    // WebSocket event subscriptions
    useEffect(() => {
        if (!rideWs.current) return;

        const unsubscribers: (() => void)[] = [];

        // ride:created - confirmation that ride was created on server
        unsubscribers.push(
            rideWs.current.onRideCreated((event) => {
                console.log('📨 [RIDE] Ride created:', event.rideId);

                setRideId(event.rideId);
                setEstimatedFare(event.estimatedFare);

                // Update origin/destination from server response
                setOrigin({
                    text: event.pickup.address,
                    coords: { latitude: event.pickup.lat, longitude: event.pickup.lng },
                });
                setDestination({
                    text: event.destination.address,
                    coords: { latitude: event.destination.lat, longitude: event.destination.lng },
                });

                // Clear no drivers flag
                useRideStore.getState().setNoDriversAvailable(false);

                // Join ride room for this specific ride
                if (rideWs.current && wsClient.isConnected()) {
                    rideWs.current.joinRideRoom(event.rideId);
                }
            })
        );

        // ride:driver-assigned
        unsubscribers.push(
            rideWs.current.onDriverAssigned((event) => {
                console.log('📨 [RIDE] Driver assigned:', event.driver.firstName);

                setAssignedDriver({
                    id: event.driverId,
                    name: `${event.driver.firstName} ${event.driver.lastName}`,
                    rating: event.driver.rating,
                    totalTrips: 0,
                    phone: event.driver.phone,
                    photoUrl: event.driver.photoUrl,
                    vehicle: {
                        make: event.driver.vehicle.make,
                        model: event.driver.vehicle.model,
                        plate: event.driver.vehicle.licensePlate,
                        color: event.driver.vehicle.color || '',
                    },
                    location: { latitude: 0, longitude: 0 },
                    estimatedArrival: event.eta,
                });

                if (event.routes.toPickup.geometry) {
                    setRouteToPickup({
                        id: `pickup-${event.rideId}`,
                        distance: event.routes.toPickup.distance,
                        duration: event.routes.toPickup.duration,
                        geometry: event.routes.toPickup.geometry,
                        steps: [],
                    });
                }

                if (event.routes.toDestination.geometry) {
                    setRouteToDestination({
                        id: `destination-${event.rideId}`,
                        distance: event.routes.toDestination.distance,
                        duration: event.routes.toDestination.duration,
                        geometry: event.routes.toDestination.geometry,
                        steps: [],
                    });
                }

                setStatus('driver_assigned');
            })
        );

        // ride:driver-location
        unsubscribers.push(
            rideWs.current.onDriverLocation((event) => {
                const location = { latitude: event.location.lat, longitude: event.location.lng };
                setDriverLocation(location);

                const currentInitial = useRideStore.getState().driverInitialLocation;
                if (!currentInitial) {
                    setDriverInitialLocation(location);
                }

                updateDriverNavigationState({
                    currentStep: 'navigating',
                    remainingDistance: 0,
                    remainingTime: event.eta,
                    currentSpeed: 0,
                    currentBearing: event.bearing,
                });

                const currentStatus = useRideStore.getState().status;
                if (currentStatus === 'driver_assigned') {
                    setStatus('driver_coming');
                }
            })
        );

        // ride:arrived-at-pickup
        unsubscribers.push(
            rideWs.current.onArrivedAtPickup(() => {
                console.log('📨 [RIDE] Driver arrived at pickup');
                setStatus('driver_arrived');
            })
        );

        // ride:started
        unsubscribers.push(
            rideWs.current.onRideStarted(() => {
                console.log('📨 [RIDE] Trip started');
                startTrip();
                setStatus('trip_started');
            })
        );

        // ride:progress-update
        unsubscribers.push(
            rideWs.current.onProgressUpdate((event) => {
                setTripProgressData({
                    progress: event.progress,
                    remainingDistance: event.remainingDistance,
                    remainingTime: event.remainingTime,
                });

                const currentStatus = useRideStore.getState().status;
                if (currentStatus === 'trip_started') {
                    setStatus('in_transit');
                }
            })
        );

        // ride:arrived-at-destination
        unsubscribers.push(
            rideWs.current.onArrivedAtDestination(() => {
                console.log('📨 [RIDE] Arrived at destination');
                setStatus('arrived_destination');
            })
        );

        // ride:completed
        unsubscribers.push(
            rideWs.current.onRideCompleted((event) => {
                console.log('📨 [RIDE] Ride completed, fare:', event.finalFare);
                setFinalFare(event.finalFare);
                setStatus('rating');
            })
        );

        // ride:cancelled
        unsubscribers.push(
            rideWs.current.onRideCancelled((event) => {
                console.log('📨 [RIDE] Ride cancelled by:', event.cancelledBy);
                resetRide();
            })
        );

        // ride:no-drivers-available
        unsubscribers.push(
            rideWs.current.onNoDriversAvailable((event) => {
                console.log('📨 [RIDE] No drivers available:', event.message);
                // Update status to show no drivers message
                // The UI should display an appropriate message to the user
                useRideStore.getState().setNoDriversAvailable(true);
            })
        );

        // ride:route-recalculated
        unsubscribers.push(
            rideWs.current.onRouteRecalculated((event) => {
                console.log('📨 [RIDE] Route recalculated');
                const currentStatus = useRideStore.getState().status;

                const routeData = {
                    id: event.newRoute.id,
                    distance: event.newRoute.distance,
                    duration: event.newRoute.duration,
                    geometry: event.newRoute.geometry,
                    steps: [],
                };

                // Update appropriate route based on current status
                if (currentStatus === 'driver_assigned' || currentStatus === 'driver_coming') {
                    setRouteToPickup(routeData);
                } else if (currentStatus === 'trip_started' || currentStatus === 'in_transit') {
                    setRouteToDestination(routeData);
                }
            })
        );

        return () => {
            unsubscribers.forEach((unsub) => unsub());
        };
    }, [
        setAssignedDriver, setDriverLocation, setDriverInitialLocation,
        updateDriverNavigationState, setRouteToPickup, setRouteToDestination,
        setStatus, startTrip, setTripProgressData, setFinalFare, resetRide,
    ]);

    // Join ride room when we have a rideId
    useEffect(() => {
        if (rideId && rideWs.current && wsClient.isConnected()) {
            rideWs.current.joinRideRoom(rideId);
        }
    }, [rideId, wsClient]);

    // API Queries
    const vehicleTypesQuery = useQuery({
        queryKey: ['ride', 'vehicleTypes'],
        queryFn: () => rideApi.getVehicleTypes(),
        staleTime: 1000 * 60 * 60, // 1 hour
    });

    const paymentMethodsQuery = useQuery({
        queryKey: ['ride', 'paymentMethods'],
        queryFn: () => rideApi.getPaymentMethods(),
        staleTime: 1000 * 60 * 10, // 10 minutes
    });

    const currentRideQuery = useQuery({
        queryKey: ['ride', 'current'],
        queryFn: () => rideApi.getCurrentRide(),
        staleTime: 1000 * 5, // 5 seconds
    });

    // Mutations
    const createRideMutation = useMutation({
        mutationFn: async (data: CreateRideRequest) => {
            const validated = createRideSchema.parse(data);
            return rideApi.createRide(validated);
        },
        onMutate: async () => {
            // Optimistic update: Set status before API call completes
            const previousStatus = status;
            console.log('⚡ [RIDE] Optimistic update: Setting status to searching_driver');
            setStatus('searching_driver');
            // Clear any previous no-drivers flag
            useRideStore.getState().setNoDriversAvailable(false);
            return { previousStatus };
        },
        onSuccess: (data) => {
            console.log('✅ [RIDE] Ride created successfully:', data.rideId);
            setRideId(data.rideId);
            // Status already set by optimistic update
            if (rideWs.current && wsClient.isConnected()) {
                rideWs.current.joinRideRoom(data.rideId);
            }
        },
        onError: (error, _variables, context) => {
            console.error('❌ [RIDE] Create ride failed, reverting:', error);
            // Rollback optimistic update
            if (context?.previousStatus) {
                setStatus(context.previousStatus);
            }
        },
    });

    const cancelRideMutation = useMutation({
        mutationFn: async ({ rideId, reason }: { rideId: number; reason?: string }) => {
            const validated = cancelRideSchema.parse({ reason });
            return rideApi.cancelRide(rideId, validated);
        },
        onSuccess: () => {
            resetRide();
            queryClient.invalidateQueries({ queryKey: ['ride', 'current'] });
        },
    });

    const submitRatingMutation = useMutation({
        mutationFn: async ({ rideId, data }: { rideId: number; data: SubmitRatingRequest }) => {
            const validated = submitRatingSchema.parse(data);
            return rideApi.submitRating(rideId, validated);
        },
        onSuccess: () => {
            resetRide();
            queryClient.invalidateQueries({ queryKey: ['ride', 'current'] });
        },
    });

    // Actions
    const createRide = useCallback(() => {
        if (!origin || !destination || !selectedVehicleType || !selectedTier || !selectedPaymentMethod) {
            console.error('❌ [RIDE] Missing required data for ride creation');
            return;
        }

        return createRideMutation.mutateAsync({
            pickup: {
                address: origin.text,
                lat: origin.coords.latitude,
                lng: origin.coords.longitude,
            },
            destination: {
                address: destination.text,
                lat: destination.coords.latitude,
                lng: destination.coords.longitude,
            },
            vehicleTypeId: selectedVehicleType.id,
            tierId: selectedTier.id,
            paymentMethod: selectedPaymentMethod,
        });
    }, [origin, destination, selectedVehicleType, selectedTier, selectedPaymentMethod, createRideMutation]);

    const cancelRide = useCallback(
        (reason?: string) => {
            if (!rideId) return;
            return cancelRideMutation.mutateAsync({ rideId, reason });
        },
        [rideId, cancelRideMutation]
    );

    const submitRating = useCallback(
        (rating: number, comment?: string) => {
            if (!rideId) return;
            return submitRatingMutation.mutateAsync({
                rideId,
                data: { rating, comment },
            });
        },
        [rideId, submitRatingMutation]
    );

    const getRouteData = useCallback(
        async (id: number): Promise<RouteData> => {
            return rideApi.getRouteData(id);
        },
        []
    );

    return {
        // State
        status,
        rideId,
        origin,
        destination,
        selectedVehicleType,
        selectedTier,
        selectedPaymentMethod,
        assignedDriver,
        estimatedFare,
        noDriversAvailable,

        // Queries
        vehicleTypes: vehicleTypesQuery.data ?? [],
        paymentMethods: paymentMethodsQuery.data ?? [],
        currentRide: currentRideQuery.data,
        isLoadingVehicleTypes: vehicleTypesQuery.isLoading,
        isLoadingPaymentMethods: paymentMethodsQuery.isLoading,

        // Mutations
        createRide,
        cancelRide,
        submitRating,
        getRouteData,
        isCreatingRide: createRideMutation.isPending,
        isCancellingRide: cancelRideMutation.isPending,
        isSubmittingRating: submitRatingMutation.isPending,

        // Refetch
        refetchCurrentRide: currentRideQuery.refetch,
    };
}
